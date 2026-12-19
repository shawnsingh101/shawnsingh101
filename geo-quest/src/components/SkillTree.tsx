// Philosophy as a skill tree (prototype). One node per thinker, in era bands, grouped by branch colour. It sits in the page like
// any other content, so a thumb or a two-finger scroll moves the page and never gets caught by the tree. A thinker's photo
// takes on colour as you learn their cards; the line to the thinker they came from lights up once you've started. Tap a
// thinker for their card: a photo, how they connect, their decks, and one button to study all their decks together.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRANCH, BRANCHES, THINKERS, faceTitle, thinkerOfDeck, type Thinker } from '../philosophyTree';
import { DECKS } from '../notes';
import { cardsForNode, groupById, nodeId, shuffle } from '../cards';
import { getProgress, isUnlocked, nodeStats, skipped, update, useProgress } from '../srs';
import { Icon } from './Icons';
import { AutoButton } from './AutoButton';
import type { QuizSpec } from './Study';
import { ThinkerPhoto, initialsOf, useThinkerPhoto } from './ThinkerPhoto';
import type { Dataset } from '../types';

interface N { id: string; label: string; wiki: string; parent: string | null; also: string[]; color: string; branch: string; era: number; decks: { title: string; node: string }[]; x: number; y: number }

const COL = 88, ROW = 96, R = 24, HEAD = 98, RAIL = 26;
const ERA_NAMES = ['Before Socrates', 'Athens and the schools of living', 'Late antiquity and the Middle Ages', 'The Renaissance and the Enlightenment', 'The nineteenth century', 'The twentieth century and today'];
// Each era gets its own light tint, a date span and a dot on the timeline down the left.
const ERA_HUE = ['#d9a441', '#4a86c5', '#8a5bc8', '#c4684a', '#3f9a8c', '#5b6f8f'];
const ERA_SPAN = ['about 600 to 400 BCE', 'about 470 BCE to 200 CE', 'about 200 to 1500', 'about 1500 to 1790', 'about 1790 to 1900', '1900 to today'];
const NINETEENTH = new Set(['Fichte', 'Schelling', 'Hegel', 'Schopenhauer', 'Kierkegaard', 'Marx', 'Nietzsche', 'Bergson', 'Bentham', 'Mill', 'Peirce', 'James', 'Dewey']);

/** The thinkers with their decks and colours. Built once. */
function people(): N[] {
  const list: Thinker[] = [...THINKERS];
  const gid = (d: (typeof DECKS)[number]) => { const g = groupById('n-' + d.id); return g ? nodeId(g.id, g.topics[0].id) : null; };
  const strays = new Map<string, Thinker>();
  const decksFor = new Map<string, { title: string; node: string }[]>();
  for (const d of DECKS) {
    if (d.subject !== 'Philosophy' && !d.shelves.includes('Philosophy')) continue;
    const t = thinkerOfDeck(d.title, d.path);
    let key = t?.id;
    if (!t) {
      if (d.subject !== 'Philosophy' || ['Movements', 'Big questions'].includes(d.path[0]) || d.title === 'Ancient Greek thinkers') continue;
      key = d.title.split(':')[0].trim();
      if (!strays.has(key)) strays.set(key, { id: key, label: key, from: null, branch: 'more' });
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
    if (i < 0) return ERA_NAMES.length - 1;
    if (i < idx('Socrates')) return 0;
    if (i < idx('Plotinus')) return 1;
    if (i < idx('Machiavelli')) return 2;
    if (NINETEENTH.has(id)) return 4;
    return i < idx('Frege') ? 3 : 5;
  };
  return list.map(t => {
    const [color, branch] = colorOf(t);
    const decks = (decksFor.get(t.id) ?? []).sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
    return { id: t.id, label: t.label, wiki: faceTitle(t), parent: t.from, also: t.also ?? [], color, branch, era: eraOf(t.id), decks, x: 0, y: 0 };
  });
}

/** Era bands, each a grid of `per` across, grouped by branch so every colour sits together. */
function layout(all: N[], per: number) {
  const order = new Map(BRANCHES.map((b, i) => [b.id, i]));
  const bands: { name: string; y: number; rows: number; era: number }[] = [];
  const idx = (id: string) => THINKERS.findIndex(t => t.id === id);
  let y = 0;
  ERA_NAMES.forEach((name, e) => {
    const inEra = all.filter(n => n.era === e).sort((a, b) => (order.get(a.branch) ?? 99) - (order.get(b.branch) ?? 99) || idx(a.id) - idx(b.id));
    if (!inEra.length) return;
    const rows = Math.ceil(inEra.length / per);
    inEra.forEach((n, i) => { const c = i % per, r = Math.floor(i / per), inRow = Math.min(per, inEra.length - r * per); n.x = RAIL + (c + (per - inRow) / 2 + 0.5) * COL; n.y = y + HEAD + r * ROW; });
    bands.push({ name, y, rows, era: e }); y += HEAD + rows * ROW + 14;
  });
  return { bands, width: RAIL + per * COL, height: y };
}

// A picture that stands for each era (Wikipedia's lead image of the article), for the photo-banner preview: add ?bands=photo to the address.
const ERA_PICTURE = ['Miletus', 'Parthenon', 'Hagia Sophia', 'Age of Enlightenment', 'Industrial Revolution', 'Earthrise'];
const BAND_PHOTO = typeof location !== 'undefined' && new URLSearchParams(location.search).get('bands') === 'photo';
function BandPhoto({ era, x, y, w, h }: { era: number; x: number; y: number; w: number; h: number }) {
  const raw = useThinkerPhoto(ERA_PICTURE[era]);
  const src = raw?.replace(/\/\d+px-/, '/900px-') ?? null;
  return (
    <g clipPath={`url(#st-bandclip-${era})`}>
      <defs><clipPath id={`st-bandclip-${era}`}><rect x={x} y={y} width={w} height={h} rx={14} /></clipPath>
        <linearGradient id={`st-fade-${era}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".05" /><stop offset="1" stopColor="#000" stopOpacity=".62" /></linearGradient></defs>
      <rect x={x} y={y} width={w} height={h} fill={ERA_HUE[era]} opacity=".5" />
      {src && <image href={src} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />}
      <rect x={x} y={y} width={w} height={h} fill={`url(#st-fade-${era})`} />
    </g>
  );
}

function Face({ n, delay }: { n: N; delay: number }) {
  const src = useThinkerPhoto(n.wiki, delay);
  return (
    <g>
      <circle r={R - 3} fill={n.color} opacity={0.35} />
      {src ? <image href={src} x={-(R - 3)} y={-(R - 3)} width={(R - 3) * 2} height={(R - 3) * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#face-clip)" /> : <text className="st-initials" textAnchor="middle" dy=".35em">{initialsOf(n.label)}</text>}
    </g>
  );
}

export function SkillTree({ ds, onOpen, startStudy, startQuiz, startAuto }: { ds: Dataset; onOpen: (node: string) => void; startStudy: (nodes?: string[]) => void; startQuiz: (q: QuizSpec) => void; startAuto: (spec: { nodes?: string[] }) => void }) {
  const p = useProgress();
  const nodes = useMemo(people, []);
  const wrap = useRef<HTMLDivElement>(null);
  // How many thinkers fit across: 4 on a phone (labels stay readable at full size), more on a wider screen.
  const [per, setPer] = useState(4);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const fit = () => setPer(Math.max(4, Math.min(10, Math.floor(el.clientWidth / COL))));
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
  }, []);
  const { bands, width, height } = useMemo(() => layout(nodes, per), [nodes, per]);
  const byId = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  const stats = new Map<string, { f: number; known: number; total: number; due: number; mastered: number; open: boolean }>();
  for (const n of nodes) {
    let known = 0, total = 0, due = 0, mastered = 0, open = n.decks.length === 0;
    for (const d of n.decks) { const s = nodeStats(ds, p, d.node); known += s.known; total += s.total; due += s.due; mastered += s.mastered; if (isUnlocked(ds, p, d.node)) open = true; }
    stats.set(n.id, { f: total ? known / total : 0, known, total, due, mastered, open });
  }
  const [card, setCard] = useState<N | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const openCard = (n: N) => { setFocus(n.id); if (n.decks.length) setCard(n); };
  const nextUp = () => {
    const cand = nodes.filter(n => n.decks.length && stats.get(n.id)!.f < 0.5 && (stats.get(n.id)!.known > 0 || !n.parent || (stats.get(n.parent)?.f ?? 1) >= 0.5));
    const t = cand.sort((a, b) => stats.get(b.id)!.known - stats.get(a.id)!.known || a.era - b.era)[0];
    if (t) document.getElementById('st-' + t.id.replace(/\W/g, '_'))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        <span className="muted small">Tap a thinker for their decks. Lines show who came from whom.</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="group" aria-label="Philosophy skill tree: thinkers in eras, joined to the thinkers they came from">
        <defs><clipPath id="face-clip"><circle r={R - 3} /></clipPath></defs>
        <line x1={RAIL / 2} x2={RAIL / 2} y1={bands[0].y + 46} y2={bands[bands.length - 1].y + 46} className="st-rail" />
        {bands.map(b => <g key={b.name} style={{ ['--era' as string]: ERA_HUE[b.era] }}>
          <defs>
            {/* A banner pattern for the first two eras: waves for the Ionian sea, a Greek key for Athens. */}
            <pattern id={'st-wave-' + b.era} width="30" height="14" patternUnits="userSpaceOnUse"><path d="M0,5 Q7.5,-1 15,5 T30,5 M0,11 Q7.5,5 15,11 T30,11" className="st-patt" /></pattern>
            <pattern id={'st-key-' + b.era} width="18" height="14" patternUnits="userSpaceOnUse"><path d="M0,13 V1 H13 V10 H5 V5 H9 M13,13 H18" className="st-patt" /></pattern>
          </defs>
          <rect x={RAIL} y={b.y + 4} width={width - RAIL - 4} height={HEAD + b.rows * ROW - 4} rx={14} className="st-band" />
          <rect x={RAIL} y={b.y + 4} width={5} height={HEAD + b.rows * ROW - 4} rx={2.5} className="st-bandbar" />
          {BAND_PHOTO
            ? <>
                <BandPhoto era={b.era} x={RAIL} y={b.y + 4} w={width - RAIL - 4} h={64} />
                <circle cx={RAIL / 2} cy={b.y + 46} r={6} className="st-raildot" />
                <text x={RAIL + 16} y={b.y + 44} className="st-era st-era-photo">{b.name}</text>
                <text x={RAIL + 16} y={b.y + 60} className="st-span st-span-photo">{ERA_SPAN[b.era]}</text>
              </>
            : <>
                {(b.era === 0 || b.era === 1) && <rect x={RAIL + 16} y={b.y + 14} width={width - RAIL - 34} height={14} fill={b.era === 0 ? `url(#st-wave-${b.era})` : `url(#st-key-${b.era})`} className="st-banner" />}
                <circle cx={RAIL / 2} cy={b.y + 46} r={6} className="st-raildot" />
                <text x={RAIL + 16} y={b.y + 50} className="st-era">{b.name}</text>
                <text x={RAIL + 16} y={b.y + 68} className="st-span">{ERA_SPAN[b.era]}</text>
              </>}
        </g>)}
        {nodes.filter(n => n.parent && byId.has(n.parent)).map(n => {
          const u = byId.get(n.parent!)!, s = stats.get(n.id)!, lit = s.known > 0, hot = n.id === focus;
          if (!lit && !hot) return null;
          return <path key={'e' + n.id} d={edge(u, n)} className={'st-edge' + (lit ? ' lit' : '') + (hot ? ' hot' : '')} style={{ stroke: n.color }} />;
        })}
        {nodes.filter(n => n.id === focus).flatMap(n => n.also.filter(a => byId.has(a)).map(a => <path key={'a' + n.id + a} d={edge(byId.get(a)!, n)} className="st-also" style={{ stroke: n.color }} />))}
        {nodes.map((n, i) => {
          const s = stats.get(n.id)!, C = 2 * Math.PI * (R + 1.5), done = s.total > 0 && s.mastered === s.total, locked = !s.open;
          const ready = !locked && s.known === 0 && n.decks.length > 0 && (n.parent === null || (stats.get(n.parent)?.f ?? 0) >= 0.5);
          return (
            <g key={n.id} id={'st-' + n.id.replace(/\W/g, '_')} transform={`translate(${n.x},${n.y})`} className={'st-node' + (locked ? ' locked' : '') + (ready ? ' ready' : '') + (n.decks.length ? '' : ' empty')}
              onClick={() => openCard(n)} onPointerEnter={e => { if (e.pointerType === 'mouse') setFocus(n.id); }} onPointerLeave={e => { if (e.pointerType === 'mouse') setFocus(null); }}
              role="button" tabIndex={0} aria-label={`${n.label}: ${s.known} of ${s.total} known`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') openCard(n); }}>
              <circle r={R + 1.5} className="st-track" />
              {s.f > 0 && <circle r={R + 1.5} className="st-ring" style={{ strokeDasharray: `${s.f * C} ${C}` }} transform="rotate(-90)" />}
              <Face n={n} delay={i * 30} />
              {locked && <g className="st-lock" transform={`translate(${R - 6},${R - 6})`}><circle r="9" /><path d="M-3,-1.5 v-2 a3,3 0 0 1 6,0 v2 M-4,-1.5 h8 v6 h-8 z" /></g>}
              {done && <circle className="st-gem" cx={R - 3} cy={-(R - 3)} r="6" />}
              {s.due > 0 && <g transform={`translate(${-(R - 2)},${-(R - 2)})`}><circle r="8" className="st-due" /><text textAnchor="middle" dy=".35em" className="st-duen">{s.due > 99 ? '99+' : s.due}</text></g>}
              <text className="st-label" y={R + 15} textAnchor="middle">{n.label.length > 14 ? <><tspan x="0">{n.label.slice(0, n.label.lastIndexOf(' ', 14) > 0 ? n.label.lastIndexOf(' ', 14) : 14)}</tspan><tspan x="0" dy="1.05em">{n.label.slice(n.label.lastIndexOf(' ', 14) > 0 ? n.label.lastIndexOf(' ', 14) + 1 : 14)}</tspan></> : n.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="st-legend">
        {BRANCHES.filter(b => b.id !== 'more' || nodes.some(n => n.branch === 'more')).map(b => <span key={b.id}><i style={{ background: b.color }} />{b.name}</span>)}
        <span className="muted">The ring around a face fills as you learn that thinker's cards; a gold dot means all mastered.</span>
      </div>
      {card && cs && (
        <div className="sheet st-card" role="dialog" aria-label={card.label}>
          <button className="btn ghost close icon-btn" onClick={() => setCard(null)} aria-label="Close"><Icon name="x" /></button>
          <div className="st-card-head">
            <ThinkerPhoto wiki={card.wiki} name={card.label} size={96} className="st-card-photo" />
            <div>
              <h2>{card.label}</h2>
              <span className="st-pill" style={{ background: card.color }}>{BRANCH.get(card.branch)!.name}</span>
              <p className="muted small">{ERA_NAMES[card.era]}</p>
            </div>
          </div>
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
