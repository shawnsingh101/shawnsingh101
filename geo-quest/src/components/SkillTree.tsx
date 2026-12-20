// A subject as a skill tree (Philosophy first; other subjects build theirs from their decks, see genericSpec). One node per thinker, in era bands, grouped by branch colour. It sits in the page like
// any other content, so a thumb or a two-finger scroll moves the page and never gets caught by the tree. A thinker's photo
// takes on colour as you learn their cards; the line to the thinker they came from lights up once you've started. Tap a
// thinker for their card: a photo, how they connect, their decks, and one button to study all their decks together.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRANCH, BRANCHES, ERA_BANNERS, THINKERS, faceTitle, thinkerOfDeck, type Thinker } from '../philosophyTree';
import { commonsUrl } from '../data';
import { DECKS, HISTORY_SHELVES } from '../notes';
import { BAND_BANNERS, DISTRICT_BANNERS, SUBJECT_BANNERS, type Banner } from '../banners';
import { DISTRICTS, SUBJECTS } from '../subjects';
import { cardsForNode, groupById, groupsShownIn, nodeId, sectionAndDescendants, sectionChain, shuffle } from '../cards';
import { getProgress, isUnlocked, nodeStats, skipped, update, useProgress } from '../srs';
import { Icon, type IconName } from './Icons';
import { AutoButton } from './AutoButton';
import type { QuizSpec } from './Study';
import { ThinkerPhoto, initialsOf, useThinkerPhoto } from './ThinkerPhoto';
import { Cover } from './Cover';
import { COVER_K } from '../coverScale';
import { MyPhoto, PhotoEditor, SvgPhoto } from './PhotoEditor';
import { useNodePhoto, type NodePhoto } from '../nodePhotos';
import { photoOf } from '../deckPhoto';
import type { Dataset } from '../types';

interface N { photo?: string; id: string; label: string; wiki: string; parent: string | null; also: string[]; color: string; branch: string; era: number; icon?: IconName; person?: boolean; decks: { title: string; node: string }[]; x: number; y: number; tw?: number }
/** A tree: its bands (eras in Philosophy, folders elsewhere), its bubbles and how they are coloured. */
type Era = { key?: string; crumb?: string[]; parent?: number; name: string; span: string; hue: string; banner?: Banner; cover: string; shelf?: number; rank?: number };
/** `shelves` (History) are bigger bands that hold several of the eras as inner bands, the way the list nests History of Japan under Asian history. */
interface Spec { subject: string; eras: Era[]; shelves?: Era[]; branches: { id: string; name: string; color: string }[]; nodes: N[]; links: boolean }

const TOP_CH = Math.round(110 * COVER_K), SUB_CH = Math.round(72 * COVER_K); // a cover's height in the tree (see src/coverScale.ts); everything below it moves down by the same extra
const BASE_COL = 88, ROW = 108, R = 24, HEAD = 164 + TOP_CH - 110, RAIL = 26, SHELF_HEAD = 132 + TOP_CH - 110, SUB_HEAD = 134 + SUB_CH - 72, INSET = 12, TILE_ROW = 76, HEAD_ONLY = 90 + SUB_CH - 72; // HEAD_ONLY: a band that only holds other bands is just its cover
const ERA_NAMES = ['Before Socrates', 'Athens and the schools of living', 'Late antiquity and the Middle Ages', 'The Renaissance and the Enlightenment', 'The nineteenth century', 'The twentieth century and today', 'Movements and big questions'];
// Each era gets its own light tint, a date span and a dot on the timeline down the left.
const ERA_HUE = ['#d9a441', '#4a86c5', '#8a5bc8', '#c4684a', '#3f9a8c', '#5b6f8f', '#8a8a96'];
const ERA_SPAN = ['about 600 to 400 BCE', 'about 470 BCE to 200 CE', 'about 200 to 1500', 'about 1500 to 1790', 'about 1790 to 1900', '1900 to today', 'ideas more than people'];
const NINETEENTH = new Set(['Fichte', 'Schelling', 'Hegel', 'Schopenhauer', 'Kierkegaard', 'Marx', 'Nietzsche', 'Bergson', 'Bentham', 'Mill', 'Peirce', 'James', 'Dewey']);

/** The thinkers with their decks and colours. Built once. */
function people(): N[] {
  const list: Thinker[] = [...THINKERS];
  const gid = (d: (typeof DECKS)[number]) => { const g = groupById('n-' + d.id); return g ? nodeId(g.id, g.topics[0].id) : null; };
  const strays = new Map<string, Thinker>(), ideas = new Set<string>(), ideaIcon = new Map<string, IconName>();
  const decksFor = new Map<string, { title: string; node: string }[]>();
  for (const d of DECKS) {
    if (d.subject !== 'Philosophy' && !d.shelves.includes('Philosophy')) continue;
    const t = thinkerOfDeck(d.title, d.path);
    let key = t?.id;
    if (!t) {
      // Not on the family tree: a movement or big question is an idea bubble; any other thinker lands under "More thinkers".
      const idea = d.subject === 'Philosophy' && (['Movements', 'Big questions'].includes(d.path[0]) || d.title === 'Ancient Greek thinkers');
      const pre = d.title.split(':')[0].trim(), full = idea ? undefined : DECKS.find(x => x.subject === 'People' && !x.title.includes(':') && (norm(x.title) === norm(pre) || norm(x.title).endsWith(' ' + norm(pre))))?.title;
      key = full ?? pre;
      if (!strays.has(key)) { strays.set(key, { id: key, label: key, from: null, branch: 'more' }); if (idea) { ideas.add(key); ideaIcon.set(key, (groupById('n-' + d.id)?.topics[0].icon ?? 'book') as IconName); } }
    }
    const node = gid(d); if (!node || !key) continue;
    decksFor.set(key, [...(decksFor.get(key) ?? []), { title: d.title, node }]);
  }
  list.push(...strays.values());
  const colorOf = (t: Thinker): [string, string] => {
    if (t.branch) return [BRANCH.get(t.branch)!.color, t.branch];
    const up = t.from ? list.find(x => x.id === t.from) : undefined;
    return up ? colorOf(up) : [BRANCH.get('more')!.color, 'more'];
  };
  const idx = (id: string) => THINKERS.findIndex(t => t.id === id);
  const eraOf = (id: string): number => {
    const i = idx(id);
    if (i < 0) return 5;
    if (i < idx('Socrates')) return 0;
    if (i < idx('Plotinus')) return 1;
    if (i < idx('Machiavelli')) return 2;
    if (NINETEENTH.has(id)) return 4;
    return i < idx('Frege') ? 3 : 5;
  };
  return list.map(t => {
    const [color, branch] = colorOf(t);
    const decks = (decksFor.get(t.id) ?? []).sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
    const idea = ideas.has(t.id);
    return { id: t.id, label: t.label, wiki: idea ? '' : faceTitle(t), icon: idea ? ideaIcon.get(t.id) : undefined, parent: t.from, also: t.also ?? [], color, branch, era: idea ? 6 : eraOf(t.id), decks, x: 0, y: 0 };
  });
}


const PHILO = 'Philosophy';
/** Subjects shown as a tree (with a Skill tree | List switch). */
export const TREE_SUBJECTS = [PHILO, 'Art', 'Music', 'Literature', 'Critical theory', 'International relations', 'Psychology', 'Sociology', 'Political thought', 'Government', 'Science', 'History', 'Math', 'Games', 'Film', 'Religion', 'Economics', 'Anthropology', 'Poetry', 'Architecture', 'Computer science', 'Artificial intelligence', 'Cybersecurity', 'Home systems', 'Food & drink', 'Books', 'Life', 'Policy', 'Foreign Service', 'Geography', 'Earth history', 'Languages', 'People'];
const PALETTE = ['#c4684a', '#4a86c5', '#8a5bc8', '#d9a441', '#3f9a8c', '#5b6f8f', '#b5527a', '#6f9a3f'];

function philosophySpec(): Spec {
  return { subject: PHILO, links: true, nodes: people(), branches: BRANCHES, eras: ERA_NAMES.map((name, i) => ({ name, span: ERA_SPAN[i], hue: ERA_HUE[i], banner: ERA_BANNERS[i], cover: 'era-' + i })) };
}

const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/**
 * Any other subject: its decks grouped into bubbles. A person's decks ("Monet: paintings by period" + the People deck "Claude Monet")
 * make one bubble with their photo; a topic's decks make one bubble with the deck icon. A band is the deck's folder.
 */
function genericSpec(subject: string): Spec {
  const own = (d: (typeof DECKS)[number]) => d.subject === subject;
  const decks = DECKS.filter(d => own(d) || d.shelves.includes(subject)).sort((a, b) => +own(b) - +own(a));
  const people = decks.filter(d => d.subject === 'People' && !d.title.includes(':')).map(d => d.title);
  const gid = (d: (typeof DECKS)[number]) => { const g = groupById('n-' + d.id); return g ? { node: nodeId(g.id, g.topics[0].id), icon: g.topics[0].icon as IconName } : null; };
  // A band is a folder of the list, named exactly as the list names it (the deepest folder: "Permitting and the grid", not "Energy"). A band is a
  // chain of folder names joined by SEP; a folder that holds other folders becomes a bigger band around them (see the tree built below).
  // History's shelves are the first link of the chain (Asian history › History of Japan), as the list nests them.
  const SEP = '\u0001';
  const shelfOfFolder = (folder: string) => HISTORY_SHELVES.find(sh => sh.folders.some(f => f.name === folder));
  const bandOf = (d: (typeof DECKS)[number]) => {
    if (!own(d)) return d.path[0] ?? subject;
    if (subject === 'Government') return d.path[d.path.length - 1] ?? subject;
    if (d.band && d.path.length) return d.path[0] + SEP + d.band; // `band:` puts a deck in a sibling folder's band (Kiyoshi Kurosawa among the directors)
    if (subject === 'History' && d.path.length) {
      const sh = shelfOfFolder(d.path[0]), inside = sh?.folders.find(f => f.name === d.path[0])?.inside;
      return [...(sh ? [sh.shelf] : []), ...(inside ? [inside] : []), ...d.path].join(SEP);
    }
    return d.path.length ? d.path.join(SEP) : subject;
  };
  type Grp = { label: string; person: boolean; band: string; mine: boolean; icon?: IconName; photo?: string; decks: { title: string; node: string }[] };
  const groups = new Map<string, Grp>();
  const add = (label: string, person: boolean, band: string, mine: boolean, title: string, node: string, icon: IconName) => {
    const e = groups.get(label) ?? { label, person, band, mine, icon, decks: [] };
    e.person ||= person; e.mine ||= mine; e.decks.push({ title, node }); groups.set(label, e);
    return e;
  };
  for (const d of decks) {
    const g = gid(d); if (!g) continue;
    const colon = d.title.includes(':'), prefix = d.title.split(':')[0].trim();
    const full = people.find(n => norm(n) === norm(prefix) || norm(n).endsWith(' ' + norm(prefix)));
    const grp = add(d.person ?? full ?? (colon ? prefix : d.title), !!d.person || !!full || (own(d) && colon && /^(ideas|works)\b/i.test(d.title.split(':')[1].trim())), bandOf(d), own(d), d.title, g.node, g.icon);
    if (!grp.photo && !grp.person) grp.photo = photoOf(d);
  }
  // Everything else the subject's list shows: collections (works by period and country, composers, scenes, books).
  const secs = (SUBJECTS.find(x => x.name === subject)?.sections() ?? []).flatMap(sectionAndDescendants);
  for (const g of new Set(secs.flatMap(x => groupsShownIn(x)))) {
    if (g.id.startsWith('n-')) continue;
    const chain = sectionChain(g.section), band = chain[0] === subject ? (subject === 'History' && HISTORY_SHELVES.some(sh => sh.shelf === chain[1]) ? chain.slice(1).join(SEP) : chain[1] ?? 'Collections') : chain[0];
    const composer = g.id.startsWith('cc-');
    // Every topic of a collection group is a deck of its own (Western Europe: countries, capitals, flags, leaders, currencies…), as in the list.
    for (const t of g.topics) add(g.name, composer, band === subject ? 'Collections' : band, false, g.topics.length > 1 ? t.name : g.name, nodeId(g.id, t.id), t.icon as IconName);
  }
  // "Composers" (People shelf) and "By composer" (collection) are one band; a band with only one or two shelved people folds into "More people".
  const key = (b: string) => norm(b).replace(/^by /, '').replace(/s$/, '');
  const display = new Map<string, string>();
  for (const g of groups.values()) { const k = key(g.band); if (!display.has(k)) display.set(k, g.band); }
  const sizes = new Map<string, number>(); for (const g of groups.values()) sizes.set(key(g.band), (sizes.get(key(g.band)) ?? 0) + 1);
  for (const g of groups.values()) { const k = key(g.band); if (!g.mine && g.person && (sizes.get(k) ?? 0) < 3 && [...groups.values()].filter(x => key(x.band) === k).every(x => !x.mine)) g.band = 'More people'; else g.band = display.get(k)!; }
  // A folder that has decks of its own and folders inside it keeps its loose decks in an 'Overview' band inside it.
  const tops = new Set([...groups.values()].map(g => g.band).filter(k => k.includes(SEP)).map(k => k.split(SEP)[0]));
  for (const g of groups.values()) if (tops.has(g.band) && g.band !== 'More people') g.band += SEP + 'Overview';
  const bands = [...new Set([...groups.values()].map(g => g.band))];
  const base = SUBJECT_BANNERS[subject] ?? DISTRICT_BANNERS[DISTRICTS.find(x => x.subjects.includes(subject))?.id ?? ''];
  // The tree of bands: every folder on the way to a deck is a node. A folder with decks makes a band; one that only holds other
  // folders makes a bigger band around them (a shelf at the top level). A folder holding nothing but one other folder is skipped and
  // its name goes in the small print under its child (Energy › "Permitting and the grid"). History's shelves never are.
  const chainOf = (k: string) => k.split(SEP), parentKey = (k: string) => chainOf(k).slice(0, -1).join(SEP);
  const keys = new Set<string>(); for (const b of bands) { const c = chainOf(b); for (let i = 1; i <= c.length; i++) keys.add(c.slice(0, i).join(SEP)); }
  const kidsOfKey = (k: string) => [...keys].filter(x => parentKey(x) === k && x !== k);
  const histRank = (k: string) => { const c = chainOf(k); if (subject !== 'History') return 0; if (c.length === 1) { const i = HISTORY_SHELVES.findIndex(sh => sh.shelf === c[0]); return i < 0 ? 99 : i; } const sh = HISTORY_SHELVES.find(x => x.shelf === c[0]); const i = sh?.folders.findIndex(f => f.name === c[1]) ?? -1; return c.length === 2 && i >= 0 ? i : 0; };
  const sorted = (ks: string[]) => ks.map((k, i) => ({ k, i })).sort((a, b) => histRank(a.k) - histRank(b.k) || a.i - b.i).map(x => x.k);
  const skipped = (k: string) => subject !== 'History' && !bands.includes(k) && kidsOfKey(k).length === 1;
  const crumbs = (k: string) => { const out: string[] = []; for (let p = parentKey(k); p; p = parentKey(p)) if (skipped(p)) out.unshift(chainOf(p).pop()!); return out; };
  const shown = (k: string): string | null => { let p = parentKey(k); while (p && skipped(p)) p = parentKey(p); return p || null; }; // nearest band above it
  const order: string[] = []; const walk = (parent: string | null) => { for (const k of sorted([...keys].filter(x => !skipped(x) && shown(x) === parent))) { order.push(k); walk(k); } };
  walk(null);
  const shelfKeys = order.filter(k => shown(k) === null && [...keys].some(x => !skipped(x) && shown(x) === k));
  const eraKeys = order.filter(k => !shelfKeys.includes(k));
  const lookupBanner = (k: string) => { for (const nm of [...chainOf(k)].reverse()) { const b = BAND_BANNERS[subject + '/' + nm]; if (b) return b; } return undefined; };
  const coverKey = (k: string) => { const c = chainOf(k); return (subject === 'History' && c.length > 1 && HISTORY_SHELVES.some(sh => sh.shelf === c[0]) ? c.slice(1) : c).join('-'); };
  const eras: Era[] = eraKeys.map((key, i) => ({ key, name: chainOf(key).pop()!, span: '', hue: PALETTE[i % PALETTE.length], banner: lookupBanner(key) ?? (base && { ...base, focus: [0.5, 0.2, 0.8, 0.35, 0.65][i % 5] }), cover: `band-${subject}-${coverKey(key)}`, crumb: crumbs(key) }));
  const eraOfKey = (k: string) => eraKeys.indexOf(k);
  const nodes: N[] = [...groups.values()].map(g => ({ photo: g.person ? undefined : g.photo, id: subject + ':' + g.label, label: g.label, wiki: g.person ? g.label : '', person: g.person, icon: g.icon, parent: null, also: [], color: eras[eraOfKey(g.band)].hue, branch: g.band, era: eraOfKey(g.band), decks: g.decks.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true })), x: 0, y: 0 }));
  const noun = (n: number, ps: number) => ps === n ? `${n} ${n === 1 ? 'person' : 'people'}` : ps === 0 ? `${n} ${n === 1 ? 'topic' : 'topics'}` : `${n} people and topics`;
  eras.forEach((e, i) => { const n = nodes.filter(x => x.era === i).length, ps = nodes.filter(x => x.era === i && x.person).length; e.span = [...e.crumb ?? [], ...(n ? [noun(n, ps)] : [`${eras.filter(x => shown(x.key!) === e.key).length} parts`])].join(' · '); });
  // Shelves (the bigger bands) and which one each band sits in; parent = the band it sits directly inside, if it is not the shelf itself.
  const shelves: Era[] | undefined = shelfKeys.length ? shelfKeys.map((nm, k) => {
    const name = chainOf(nm).pop()!, inner = eras.filter(e => e.key!.startsWith(nm + SEP)), count = nodes.filter(n => inner.some(e => eras.indexOf(e) === n.era)).length;
    const hi = subject === 'History' ? HISTORY_SHELVES.findIndex(sh => sh.shelf === name) : k;
    return { name: name.replace(/^\d+\s+/, ''), span: subject === 'History' ? `${inner.length} ${inner.length === 1 ? 'history' : 'histories'}, ${count} topics` : `${inner.length} parts, ${count} topics`, hue: PALETTE[((hi < 0 ? k : hi) + 3) % PALETTE.length], banner: lookupBanner(nm) ?? (base && { ...base, focus: [0.5, 0.25, 0.75, 0.4][k % 4] }), cover: `shelf-${subject}-${name}` };
  }) : undefined;
  eras.forEach((e, i) => {
    const sk = shelfKeys.findIndex(s => e.key!.startsWith(s + SEP)); if (sk >= 0) e.shelf = sk;
    const par = shown(e.key!); const pi = par ? eraOfKey(par) : -1; if (pi >= 0) e.parent = pi;
    e.rank = i;
  });
  return { subject, links: false, nodes, eras, shelves, branches: eras.map(e => ({ id: e.key ?? e.name, name: e.name, color: e.hue })) };
}

const SPECS = new Map<string, Spec>();
export function specFor(subject: string): Spec { let s = SPECS.get(subject); if (!s) { s = subject === PHILO ? philosophySpec() : genericSpec(subject); SPECS.set(subject, s); } return s; }

/** Era bands, each a grid of `per` across, grouped by branch so every colour sits together. */
function layout(spec: Spec, per: number, closed: Set<number> = new Set(), cw = 0) {
  const all = spec.nodes, order = new Map(spec.branches.map((b, i) => [b.id, i]));
  type B = { name: string; y: number; h: number; era: number; kind: 'top' | 'shelf' | 'sub'; shelf?: number; lvl: number };
  const bands: B[] = [], hidden = new Set<number>();
  const idx = (id: string) => all.findIndex(t => t.id === id);
  const inset = spec.shelves ? INSET : 0, NEST = 8; // each level of band inside another is drawn a little narrower
  // The drawing is exactly as wide as its box, so it is never scaled: Safari places the banners (foreignObject) wrongly in a scaled SVG.
  const COL0 = cw > 0 ? (cw - RAIL - 2 * inset) / per : BASE_COL, width = RAIL + per * COL0 + 2 * inset;
  let y = 0;
  /** Lay out one era's bubbles starting at y (after a header of headH); returns the band's height (-1 if it has no bubbles). `ex` narrows the grid on both sides for a band nested inside others. */
  const grid = (e: number, y0: number, headH: number, ex = 0) => {
    const inEra = all.filter(n => n.era === e).sort((a, b) => (order.get(a.branch) ?? 99) - (order.get(b.branch) ?? 99) || idx(a.id) - idx(b.id));
    if (!inEra.length) return -1;
    const COL = (per * COL0 - 2 * ex) / per, x0 = RAIL + inset + ex;
    // People are round bubbles with a name; topics (History periods, decks) are wide tiles with the title and its dates, one per row on a phone (two across would squeeze the names), more across on a wider screen.
    const tileMode = !spec.links, circles = inEra.filter(n => !tileMode || n.person), tiles = inEra.filter(n => tileMode && !n.person);
    const rows = Math.ceil(circles.length / per);
    circles.forEach((n, i) => { const c = i % per, r = Math.floor(i / per), inRow = Math.min(per, circles.length - r * per); n.x = x0 + (c + (per - inRow) / 2 + 0.5) * COL; n.y = y0 + headH + r * ROW; n.tw = undefined; });
    let h = headH + rows * ROW - 4;
    if (tiles.length) {
      const perT = per < 6 ? 1 : Math.max(2, Math.floor(per / 2)), tw = (per * COL) / perT, top = rows ? y0 + headH + rows * ROW - 28 : y0 + headH - 22;
      tiles.forEach((n, i) => { const c = i % perT, r = Math.floor(i / perT), inRow = Math.min(perT, tiles.length - r * perT); n.x = x0 + (c + (perT - inRow) / 2 + 0.5) * tw; n.y = top + 32 + r * TILE_ROW; n.tw = tw - 8; });
      h = top - y0 + Math.ceil(tiles.length / perT) * TILE_ROW + 4;
    }
    return h;
  };
  const kidsOf = (e: number, shelf?: number) => spec.eras.map((_, i) => i).filter(i => e >= 0 ? spec.eras[i].parent === e : spec.eras[i].parent === undefined && spec.eras[i].shelf === shelf).sort((a, b) => (spec.eras[a].rank ?? 0) - (spec.eras[b].rank ?? 0));
  /** A band inside a shelf (or inside another band): its own bubbles, then the bands inside it. Returns its height, or -1 if it holds nothing. */
  const place = (e: number, y0: number, lvl: number): number => {
    const slot: B = { name: spec.eras[e].name, y: y0, h: 0, era: e, kind: 'sub', shelf: spec.eras[e].shelf, lvl };
    const at = bands.length; bands.push(slot);
    let h = grid(e, y0, SUB_HEAD, (lvl - 1) * NEST), yy = y0 + (h < 0 ? HEAD_ONLY : h) + 22, any = h >= 0;
    for (const k of kidsOf(e)) { const kh = place(k, yy, lvl + 1); if (kh < 0) continue; yy += kh + 22; any = true; }
    if (!any) { bands.splice(at, 1); return -1; }
    const own = h < 0 ? HEAD_ONLY : h; slot.h = yy > y0 + own + 22 ? yy - 22 - y0 + 6 : own;
    return slot.h;
  };
  const shelfOf = (e: number) => spec.eras[e].shelf;
  // Shelves first (in their order, each holding its bands), then any band that has no shelf.
  (spec.shelves ?? []).forEach((sh, si) => {
    const top = y, inner = spec.eras.map((_, e) => e).filter(e => shelfOf(e) === si);
    if (closed.has(si)) { inner.forEach(e => hidden.add(e)); if (all.some(n => inner.includes(n.era))) { bands.push({ name: sh.name, y: top, h: SHELF_HEAD - 4, era: -1, kind: 'shelf', shelf: si, lvl: 0 }); y = top + SHELF_HEAD + 14; } return; }
    const slot: B = { name: sh.name, y: top, h: 0, era: -1, kind: 'shelf', shelf: si, lvl: 0 }, at = bands.length; bands.push(slot);
    let yy = top + SHELF_HEAD + 8, any = false;
    for (const e of kidsOf(-1, si)) { const h = place(e, yy, 1); if (h < 0) continue; yy += h + 22; any = true; }
    if (!any) { bands.splice(at, 1); return; }
    slot.h = yy - top + 4; y = yy + 18;
  });
  spec.eras.forEach(({ name }, e) => {
    if (shelfOf(e) !== undefined) return;
    const h = grid(e, y, HEAD); if (h < 0) return;
    bands.push({ name, y, h, era: e, kind: 'top', lvl: 0 }); y += h + 18;
  });
  return { bands, width, height: y, hidden };
}

/** "The Punic Wars (264–146 BC)" → the title and its dates, shown on two lines in a tile. */
function splitDates(label: string): [string, string] {
  const m = label.match(/^(.*?)\s*\(([^()]*\d[^()]*)\)\s*$/);
  return m ? [m[1], m[2]] : [label, ''];
}

/** A bubble's name over up to three short lines, ending in … if it still doesn't fit. */
function wrapLabel(label: string, width = 13, lines = 3): string[] {
  const out: string[] = []; let cur = '';
  for (const w of label.split(' ')) {
    if (cur && (cur + ' ' + w).length > width) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  const cut = out.map(l => l.length > width + 2 ? l.slice(0, width) + '…' : l);
  return cut.length > lines ? [...cut.slice(0, lines - 1), cut.slice(lines - 1).join(' ').slice(0, width) + '…'] : cut;
}

/** The photo shown for a bubble: the owner's own, else the deck's default (front matter or best card picture). */
function useShownPhoto(n: N): NodePhoto | undefined {
  const mine = useNodePhoto(n.id);
  return mine ?? (n.photo ? { file: n.photo, x: 0.5, y: 0.5, zoom: 1 } : undefined);
}

/** A tile's round badge: the owner's own photo if they set one, else the deck icon. */
function TileIcon({ n }: { n: N }) {
  const mine = useShownPhoto(n);
  return mine ? <SvgPhoto p={mine} r={15} clip="tile-clip" /> : n.icon ? <g transform="translate(-9,-9)" className="st-icon"><Icon name={n.icon} size={18} /></g> : null;
}

function Face({ n, delay }: { n: N; delay: number }) {
  const src = useThinkerPhoto(n.wiki, delay), mine = useShownPhoto(n);
  return (
    <g>
      <circle r={R - 3} fill={n.color} opacity={0.35} />
      {mine ? <SvgPhoto p={mine} r={R - 3} clip="face-clip" /> : !n.wiki && n.icon ? <g transform="translate(-10,-10)" className="st-icon"><Icon name={n.icon} size={20} /></g> : src ? <image href={src} x={-(R - 3)} y={-(R - 3)} width={(R - 3) * 2} height={(R - 3) * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#face-clip)" /> : <text className="st-initials" textAnchor="middle" dy=".35em">{initialsOf(n.label)}</text>}
    </g>
  );
}

type Stat = { f: number; known: number; total: number; due: number; mastered: number; open: boolean };
/** One bubble (a round person or topic) or tile (a wide topic) of the skill tree, drawn the same wherever it appears. `at` puts it at its place in the tree. */
function Glyph({ n, s, i = 0, ready = false, at = false, onOpen, onHover, tw: twOver }: { n: N; s: Stat; i?: number; ready?: boolean; at?: boolean; onOpen: (n: N) => void; onHover?: (id: string | null) => void; tw?: number }) {
  const C = 2 * Math.PI * (R + 1.5), done = s.total > 0 && s.mastered === s.total, locked = !s.open, place = at ? `translate(${n.x},${n.y})` : undefined, id = at ? 'st-' + n.id.replace(/\W/g, '_') : undefined;
  const tw = twOver ?? n.tw;
  if (tw) {
    const [title, dates0] = splitDates(n.label), dates = dates0 || (n.decks.length > 1 ? `${n.decks.length} decks` : ''), cx = -tw / 2 + 26, rr = 15, chars = Math.floor((tw - 62) / 6.1);
    const lines = wrapLabel(title, chars, 3), total = lines.length + (dates ? 1 : 0);
    return (
      <g id={id} transform={place} className={'st-node st-tile' + (locked ? ' locked' : '') + (ready ? ' ready' : '') + (done ? ' done' : '')} style={{ ['--mastered' as string]: n.color }}
        onClick={() => onOpen(n)} role="button" tabIndex={0} aria-label={`${n.label}: ${s.known} of ${s.total} known`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onOpen(n); }}>
        <rect x={-tw / 2} y={-30} width={tw} height={60} rx={12} className="st-tilebg" />
        <g transform={`translate(${cx},0)`}>
          <circle r={rr + 3} fill={n.color} opacity={0.3} /><circle r={rr + 3} className="st-track" />
          {s.f > 0 && <circle r={rr + 3} className="st-ring" style={{ strokeDasharray: `${s.f * 2 * Math.PI * (rr + 3)} ${2 * Math.PI * (rr + 3)}`, }} transform="rotate(-90)" />}
          <TileIcon n={n} />
          {locked && <g className="st-lock" transform="translate(13,13)"><circle r="8" /><path d="M-3,-1.5 v-2 a3,3 0 0 1 6,0 v2 M-4,-1.5 h8 v6 h-8 z" /></g>}
        </g>
        {done && <circle className="st-gem" cx={tw / 2 - 10} cy={-20} r="5" />}
        {s.due > 0 && <g transform={`translate(${tw / 2 - 12},-20)`}><circle r="8" className="st-due" /><text textAnchor="middle" dy=".35em" className="st-duen">{s.due > 99 ? '99+' : s.due}</text></g>}
        <text className="st-label tile" x={-tw / 2 + 52} y={-(total - 1) * 6.6 + 3.5}>{lines.map((l, k) => <tspan key={k} x={-tw / 2 + 52} dy={k ? '1.12em' : 0}>{l}</tspan>)}{dates && <tspan x={-tw / 2 + 52} dy="1.3em" className="st-dates">{dates}</tspan>}</text>
      </g>
    );
  }
  return (
    <g id={id} transform={place} className={'st-node' + (locked ? ' locked' : '') + (ready ? ' ready' : '') + (done ? ' done' : '') + (n.decks.length ? '' : ' empty')} style={{ ['--mastered' as string]: n.color }}
      onClick={() => onOpen(n)} onPointerEnter={e => { if (onHover && e.pointerType === 'mouse') onHover(n.id); }} onPointerLeave={e => { if (onHover && e.pointerType === 'mouse') onHover(null); }}
      role="button" tabIndex={0} aria-label={`${n.label}: ${s.known} of ${s.total} known`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onOpen(n); }}>
      <circle r={R + 1.5} className="st-track" />
      {s.f > 0 && <circle r={R + 1.5} className="st-ring" style={{ strokeDasharray: `${s.f * C} ${C}` }} transform="rotate(-90)" />}
      <Face n={n} delay={i * 30} />
      {locked && <g className="st-lock" transform={`translate(${R - 6},${R - 6})`}><circle r="9" /><path d="M-3,-1.5 v-2 a3,3 0 0 1 6,0 v2 M-4,-1.5 h8 v6 h-8 z" /></g>}
      {done && <circle className="st-gem" cx={R - 3} cy={-(R - 3)} r="6" />}
      {s.due > 0 && <g transform={`translate(${-(R - 2)},${-(R - 2)})`}><circle r="8" className="st-due" /><text textAnchor="middle" dy=".35em" className="st-duen">{s.due > 99 ? '99+' : s.due}</text></g>}
      <text className="st-label" y={R + 15} textAnchor="middle">{wrapLabel(n.label).map((l, k) => <tspan key={k} x="0" dy={k ? '1.05em' : 0}>{l}</tspan>)}</text>
    </g>
  );
}

function MateSvg({ n, s, tile, onPick }: { n: N; s: Stat; tile: boolean; onPick: (n: N) => void }) {
  const w = tile ? 236 : 96;
  return (
    <svg viewBox={tile ? `${-w / 2 - 2} -33 ${w + 4} 66` : `${-w / 2} ${-R - 6} ${w} ${2 * R + 46}`} width={w} height={tile ? 66 : 2 * R + 46} role="group">
      <defs><clipPath id="face-clip"><circle r={R - 3} /></clipPath><clipPath id="tile-clip"><circle r={15} /></clipPath></defs>
      <Glyph n={n} s={s} tw={tile ? w : undefined} onOpen={() => onPick(n)} />
    </svg>
  );
}
/** One deck's bubble or tile as it is in the tree (for the "Next" suggestion). */
export function NodeTile({ node, ds, onPick }: { node: string; ds: Dataset; onPick: (n: { label: string; decks: { title: string; node: string }[] }) => void }) {
  const p = useProgress();
  for (const subject of ['History', ...TREE_SUBJECTS]) {
    const spec = specFor(subject), n = spec.nodes.find(x => x.decks.some(d => d.node === node)); if (!n) continue;
    let known = 0, total = 0, due = 0, mastered = 0, open = false;
    for (const d of n.decks) { const t = nodeStats(ds, p, d.node); known += t.known; total += t.total; due += t.due; mastered += t.mastered; if (isUnlocked(ds, p, d.node)) open = true; }
    return <MateSvg n={n} s={{ f: total ? known / total : 0, known, total, due, mastered, open }} tile={!spec.links && !n.person} onPick={onPick} />;
  }
  return null;
}

/** The bubbles and tiles that share a banner with this deck, drawn as they are in the tree (this deck's own and, if asked, the next one marked). */
export function BandMates({ node, ds, onPick, skip }: { skip?: string; node: string; ds: Dataset; onPick: (n: { label: string; decks: { title: string; node: string }[] }) => void }) {
  const p = useProgress();
  for (const subject of ['History', ...TREE_SUBJECTS]) {
    const spec = specFor(subject), me = spec.nodes.find(n => n.decks.some(d => d.node === node)); if (!me) continue;
    const tileMode = !spec.links, mates = spec.nodes.filter(n => n.era === me.era && n.decks.length && n.id !== me.id && !(skip && n.decks.some(d => d.node === skip)));
    if (!mates.length) return null;
    const stat = (n: N): Stat => { let known = 0, total = 0, due = 0, mastered = 0, open = false; for (const d of n.decks) { const t = nodeStats(ds, p, d.node); known += t.known; total += t.total; due += t.due; mastered += t.mastered; if (isUnlocked(ds, p, d.node)) open = true; } return { f: total ? known / total : 0, known, total, due, mastered, open }; };
    return (
      <div className="band-mates">
        <b>More in {spec.eras[me.era].name}</b>
        <div className="band-mates-row">
          {mates.map(n => {
            const tile = tileMode && !n.person;
            return <div key={n.id} className="band-mate"><MateSvg n={n} s={stat(n)} tile={tile} onPick={onPick} /></div>;
          })}
        </div>
      </div>
    );
  }
  return null;
}

const SHELF_MEMORY = new Map<string, Set<number>>();
export function SkillTree({ subject, ds, onOpen, startStudy, startQuiz, startAuto }: { subject: string; ds: Dataset; onOpen: (node: string) => void; startStudy: (nodes?: string[]) => void; startQuiz: (q: QuizSpec) => void; startAuto: (spec: { nodes?: string[] }) => void }) {
  const p = useProgress();
  const spec = useMemo(() => specFor(subject), [subject]), nodes = spec.nodes;
  const wrap = useRef<HTMLDivElement>(null);
  // How many thinkers fit across: 4 on a phone (labels stay readable at full size), more on a wider screen.
  const [per, setPer] = useState(4), [cw, setCw] = useState(0);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const fit = () => { setCw(Math.round(el.clientWidth)); setPer(Math.max(4, Math.min(10, Math.floor(el.clientWidth / BASE_COL)))); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  // Shelves (History) start closed so the tree isn't crowded; tap a shelf's cover to open it.
  // Remembered while the app stays open, so coming back from a deck or quiz finds the shelf you were in still open.
  const [closed, setClosedRaw] = useState<Set<number>>(() => SHELF_MEMORY.get(subject) ?? new Set((specFor(subject).shelves ?? []).map((_, i) => i)));
  const setClosed = (f: (c: Set<number>) => Set<number>) => setClosedRaw(c => { const n = f(c); SHELF_MEMORY.set(subject, n); return n; });
  const toggleShelf = (i: number) => setClosed(c => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const { bands, width, height, hidden } = useMemo(() => layout(spec, per, closed, cw), [spec, per, closed, cw]);
  const byId = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  const stats = new Map<string, { f: number; known: number; total: number; due: number; mastered: number; open: boolean }>();
  for (const n of nodes) {
    let known = 0, total = 0, due = 0, mastered = 0, open = n.decks.length === 0;
    for (const d of n.decks) { const s = nodeStats(ds, p, d.node); known += s.known; total += s.total; due += s.due; mastered += s.mastered; if (isUnlocked(ds, p, d.node)) open = true; }
    stats.set(n.id, { f: total ? known / total : 0, known, total, due, mastered, open });
  }
  const [card, setCard] = useState<N | null>(null), [editPhoto, setEditPhoto] = useState(false);
  const myCard = useNodePhoto(card?.id ?? ''), shownCard: NodePhoto | undefined = myCard ?? (card?.photo ? { file: card.photo, x: 0.5, y: 0.5, zoom: 1 } : undefined);
  // Study a whole band (a shelf, a folder): the play button on its cover opens this sheet.
  const [bandSheet, setBandSheet] = useState<{ name: string; nodes: string[] } | null>(null);
  const within = (e: number): number[] => [e, ...spec.eras.map((_, i) => i).filter(i => spec.eras[i].parent === e).flatMap(within)];
  const bandDecks = (b: { kind: string; era: number; shelf?: number }) => { const eras = b.kind === 'shelf' ? spec.eras.map((_, i) => i).filter(i => spec.eras[i].shelf === b.shelf) : within(b.era); return nodes.filter(n => eras.includes(n.era)).flatMap(n => n.decks.map(d => d.node)); };
  const [focus, setFocus] = useState<string | null>(null);
  const openCard = (n: N) => { setEditPhoto(false); setFocus(n.id); if (n.decks.length) setCard(n); };
  const nextUp = () => {
    const cand = nodes.filter(n => n.decks.length && stats.get(n.id)!.f < 0.5 && (stats.get(n.id)!.known > 0 || !n.parent || (stats.get(n.parent)?.f ?? 1) >= 0.5));
    const t = cand.sort((a, b) => stats.get(b.id)!.known - stats.get(a.id)!.known || a.era - b.era)[0];
    if (!t) return;
    const sh = spec.eras[t.era].shelf;
    if (sh !== undefined && closed.has(sh)) { toggleShelf(sh); setTimeout(() => document.getElementById('st-' + t.id.replace(/\W/g, '_'))?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80); return; }
    document.getElementById('st-' + t.id.replace(/\W/g, '_'))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const edge = (a: N, b: N) => { const my = (a.y + b.y) / 2; return `M${a.x},${a.y + R} C${a.x},${my} ${b.x},${my} ${b.x},${b.y - R}`; };
  const cs = card ? stats.get(card.id)! : null;
  const up = card?.parent ? byId.get(card.parent) : undefined;
  const alsoOf = card ? card.also.map(a => byId.get(a)).filter((x): x is N => !!x) : [];
  const openDecks = card ? card.decks.filter(d => isUnlocked(ds, p, d.node)) : [];
  const quizAll = () => { if (!card) return; const c = card; startQuiz({ key: 'thinker:' + c.id, title: `${c.label}: all decks`, draw: () => shuffle(c.decks.flatMap(d => cardsForNode(ds, d.node))).filter(r => !skipped(getProgress(), r.kind)).slice(0, 25) }); };
  const studyAll = () => { const ns = openDecks.map(d => d.node); update(x => { x.active = [...new Set([...x.active, ...ns])]; }); startStudy(ns); };

  return (
    <div className="skilltree" ref={wrap}>
      <div className="st-bar">
        <button className="btn small" onClick={nextUp}><Icon name="play" size={14} /> Next up</button>
        <span className="muted small">{spec.links ? 'Tap a thinker for their decks. Lines show who came from whom.' : 'Tap a person or topic for its decks.'}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="group" aria-label={`${subject} skill tree`}>
        <defs><clipPath id="face-clip"><circle r={R - 3} /></clipPath><clipPath id="tile-clip"><circle r={15} /></clipPath></defs>
        <line x1={RAIL / 2} x2={RAIL / 2} y1={bands[0].y + 36} y2={bands[bands.length - 1].y + 36} className="st-rail" />
        {bands.map(b => {
          const era = b.kind === 'shelf' ? spec.shelves![b.shelf!] : spec.eras[b.era], sub = b.kind === 'sub', dx = sub ? INSET - 4 + (b.lvl - 1) * 8 : 0, x = RAIL + dx, w = width - x - 4 - dx, ch = sub ? SUB_CH : TOP_CH;
          return <g key={b.kind + b.era + b.name} style={{ ['--era' as string]: era.hue }}>
            <rect x={x} y={b.y + 4} width={w} height={b.h} rx={14} className={'st-band' + (sub ? ' sub' : '')} />
            <rect x={x} y={b.y + 4} width={5} height={b.h} rx={2.5} className="st-bandbar" />
            <foreignObject x={x + 8} y={b.y + 12} width={w - 16} height={ch}>
              <div style={{ height: ch }}><Cover id={era.cover} def={era.banner} color={era.hue} compact onTap={b.kind === 'shelf' ? () => toggleShelf(b.shelf!) : undefined}><h2>{b.name}</h2><span className="tagline">{era.span}</span></Cover></div>
            </foreignObject>
            {!sub && <circle cx={RAIL / 2} cy={b.y + 36} r={6} className="st-raildot" />}
            {b.kind === 'shelf' && <g className="st-shelf-toggle" role="button" tabIndex={0} aria-expanded={!closed.has(b.shelf!)} aria-label={`${b.name}: ${closed.has(b.shelf!) ? 'open' : 'close'}`} onClick={() => toggleShelf(b.shelf!)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') toggleShelf(b.shelf!); }}>
              <rect x={x + 8} y={b.y + 12 + ch * 0.42} width={w - 16} height={ch * 0.58} fill="transparent" />
              <g transform={`translate(${x + w - 30},${b.y + 12 + ch - 18})`} pointerEvents="none"><circle r="11" className="st-chev-bg" /><path d="M-4,-2 L0,3 L4,-2" className="st-chev" transform={closed.has(b.shelf!) ? '' : 'rotate(180)'} /></g>
            </g>}
            {bandDecks(b).length > 0 && <g className="st-shelf-toggle st-band-play" role="button" tabIndex={0} aria-label={`Study ${b.name}`} onClick={() => setBandSheet({ name: b.name, nodes: bandDecks(b) })} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setBandSheet({ name: b.name, nodes: bandDecks(b) }); }}>
              <g transform={`translate(${x + w - (b.kind === 'shelf' ? 64 : 30)},${b.y + 12 + ch - 18})`}><circle r="12" className="st-chev-bg" /><path d="M-3,-5 L5,0 L-3,5 Z" fill="#fff" /></g>
              <circle cx={x + w - (b.kind === 'shelf' ? 64 : 30)} cy={b.y + 12 + ch - 18} r="14" fill="transparent" />
            </g>}
          </g>;
        })}
        {nodes.filter(n => n.parent && byId.has(n.parent)).map(n => {
          const u = byId.get(n.parent!)!, s = stats.get(n.id)!, lit = s.known > 0, hot = n.id === focus;
          if (!lit && !hot) return null;
          return <path key={'e' + n.id} d={edge(u, n)} className={'st-edge' + (lit ? ' lit' : '') + (hot ? ' hot' : '')} style={{ stroke: n.color }} />;
        })}
        {nodes.filter(n => n.id === focus).flatMap(n => n.also.filter(a => byId.has(a)).map(a => <path key={'a' + n.id + a} d={edge(byId.get(a)!, n)} className="st-also" style={{ stroke: n.color }} />))}
        {nodes.filter(n => !hidden.has(n.era)).map((n, i) => {
          const s = stats.get(n.id)!, ready = s.open && s.known === 0 && n.decks.length > 0 && (n.parent === null || (stats.get(n.parent)?.f ?? 0) >= 0.5);
          return <Glyph key={n.id} n={n} s={s} i={i} ready={ready} at onOpen={openCard} onHover={spec.links ? setFocus : undefined} />;
        })}
      </svg>
      <div className="st-legend">
        {spec.links && BRANCHES.filter(b => b.id !== 'more' || nodes.some(n => n.branch === 'more')).map(b => <span key={b.id}><i style={{ background: b.color }} />{b.name}</span>)}
        <span className="muted st-credits">Banners from Wikimedia Commons: {[...new Map(spec.eras.flatMap(e => e.banner ? [e.banner] : []).map(b => [b.file, b])).values()].map((b, i) => <span key={b.file}>{i ? '; ' : ''}<a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(b.file.replace(/ /g, '_'))} target="_blank" rel="noreferrer">{b.title}</a></span>)}.</span>
        <span className="muted">The ring around a bubble fills as you learn its cards; a gold dot means all mastered.</span>
      </div>
      {bandSheet && (() => {
        const ns = bandSheet.nodes, open = ns.filter(n => isUnlocked(ds, p, n)), tot = ns.reduce((a, n) => { const t = nodeStats(ds, p, n); return { known: a.known + t.known, total: a.total + t.total, due: a.due + t.due }; }, { known: 0, total: 0, due: 0 });
        const study = () => { update(x => { x.active = [...new Set([...x.active, ...open])]; }); setBandSheet(null); startStudy(open); };
        const quiz = () => { const t = bandSheet.name; setBandSheet(null); startQuiz({ key: 'band:' + t, title: `${t}: all decks`, draw: () => shuffle(ns.flatMap(n => cardsForNode(ds, n))).filter(r => !skipped(getProgress(), r.kind)).slice(0, 25) }); };
        return (
          <div className="sheet st-card" role="dialog" aria-label={bandSheet.name}>
            <button className="btn ghost close icon-btn" onClick={() => setBandSheet(null)} aria-label="Close"><Icon name="x" /></button>
            <h2>{bandSheet.name}</h2>
            <div className="mini-bar"><i style={{ width: `${tot.total ? (tot.known / tot.total) * 100 : 0}%` }} /></div>
            <p className="muted small">{tot.known} of {tot.total} cards known{tot.due ? ` · ${tot.due} due` : ''} · {ns.length} deck{ns.length === 1 ? '' : 's'}{open.length < ns.length ? ` (${ns.length - open.length} still locked)` : ''}</p>
            <div className="sheet-actions">
              {open.length > 0 && <button className="btn primary" onClick={study}><Icon name="play" /> Study all {open.length} deck{open.length === 1 ? '' : 's'}</button>}
              {tot.total > 0 && <button className="btn" onClick={quiz}><Icon name="target" size={15} /> Quiz all</button>}
              {open.length > 0 && <AutoButton ds={ds} nodes={open} className="btn" onStart={() => { setBandSheet(null); startAuto({ nodes: open }); }} />}
            </div>
          </div>
        );
      })()}
      {card && cs && (
        <div className="sheet st-card" role="dialog" aria-label={card.label}>
          <button className="btn ghost close icon-btn" onClick={() => setCard(null)} aria-label="Close"><Icon name="x" /></button>
          <div className="st-card-head">
            {shownCard ? <MyPhoto p={shownCard} size={96} className="st-card-photo" /> : <ThinkerPhoto wiki={card.wiki} name={card.label} size={96} className="st-card-photo" icon={card.icon} />}
            <div>
              <h2>{card.label}</h2>
              <span className="st-pill" style={{ background: card.color }}>{spec.branches.find(b => b.id === card.branch)?.name ?? card.branch}</span>
              {spec.links && <p className="muted small">{spec.eras[card.era].name}</p>}
            </div>
          </div>
          {editPhoto ? <PhotoEditor id={card.id} label={card.label} onClose={() => setEditPhoto(false)} /> : <button className="btn small ghost" onClick={() => setEditPhoto(true)}><Icon name="image" size={14} /> {shownCard || card.wiki ? 'Change photo' : 'Add a photo'}</button>}
          <div className="mini-bar"><i style={{ width: `${cs.f * 100}%` }} /></div>
          <p className="muted small">{cs.known} of {cs.total} cards known{cs.due ? ` · ${cs.due} due` : ''} · {card.decks.length} deck{card.decks.length === 1 ? '' : 's'}</p>
          {(up || alsoOf.length > 0) && <p className="st-links small">
            {up && <>Came from <button className="linkish" onClick={() => openCard(up)}>{up.label}</button>. </>}
            {alsoOf.length > 0 && <>Also shaped by {alsoOf.map((a, i) => <span key={a.id}>{i ? ', ' : ''}<button className="linkish" onClick={() => openCard(a)}>{a.label}</button></span>)}.</>}
          </p>}
          <div className="st-decks">{card.decks.map(d => { const s = nodeStats(ds, p, d.node), lock = !isUnlocked(ds, p, d.node); return (
            <button key={d.node} className={'deck-row' + (lock ? ' locked' : '')} onClick={() => { setCard(null); onOpen(d.node); }}>
              <span className="grow"><b>{lock && <Icon name="lock" size={13} />} {d.title}</b></span>
              <span className="skill-meta">{s.due > 0 && <b className="due-pill">{s.due} due</b>}<small>{s.known}/{s.total}</small></span>
            </button>); })}</div>
          <div className="sheet-actions">
            {openDecks.length > 0 && <button className="btn primary" onClick={studyAll}><Icon name="play" /> {openDecks.length > 1 ? `Study all ${openDecks.length} decks` : 'Study'}</button>}
            {cs.total > 0 && <button className="btn" onClick={quizAll}><Icon name="target" size={15} /> Quiz{card.decks.length > 1 ? ' all decks' : ''}</button>}
            {openDecks.length > 0 && <AutoButton ds={ds} nodes={openDecks.map(d => d.node)} className="btn" onStart={() => startAuto({ nodes: openDecks.map(d => d.node) })} />}
          </div>
        </div>
      )}
    </div>
  );
}

/** What a deck's sheet shows about the person or topic bubble it belongs to (searches every tree). */
/** The deck that follows this one in the skill tree (the next in its banner; the first of the next banner after the last one). */
export function nextDeck(node: string): { node: string; title: string; band?: string; here: string; mates: { node: string; title: string }[] } | null {
  for (const subject of ['History', ...TREE_SUBJECTS]) {
    const spec = specFor(subject);
    const flat = spec.eras.flatMap((e, i) => spec.nodes.filter(n => n.era === i).flatMap(n => n.decks.map(d => ({ ...d, era: i }))));
    const at = flat.findIndex(d => d.node === node); if (at < 0) continue;
    const here = spec.eras[flat[at].era].name, mates = flat.filter(d => d.era === flat[at].era && d.node !== node).map(d => ({ node: d.node, title: d.title }));
    const nx = flat[at + 1]; if (!nx) return mates.length ? { node: '', title: '', here, mates } : null;
    return { node: nx.node, title: nx.title, band: nx.era !== flat[at].era ? spec.eras[nx.era].name : undefined, here, mates };
  }
  return null;
}
export function thinkerSummary(node: string) {
  for (const subject of TREE_SUBJECTS) {
    const spec = specFor(subject), n = spec.nodes.find(x => x.decks.some(d => d.node === node)); if (!n) continue;
    const name = (id: string | null) => spec.nodes.find(x => x.id === id)?.label;
    return { label: n.label, wiki: n.wiki, icon: n.icon, color: n.color, branch: spec.branches.find(b => b.id === n.branch)?.name ?? '', era: spec.links ? spec.eras[n.era].name : '', from: name(n.parent), also: n.also.map(name).filter(Boolean) as string[], decks: n.decks };
  }
  return null;
}
