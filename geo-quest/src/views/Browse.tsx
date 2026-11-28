// Library › Browse: every deck and every card in one place, to look through and fix. Left: the decks, by subject and
// folder. Middle: the chosen deck's cards. Right: the chosen card's editor with a live preview, and Study it. Edits are
// kept in My changes on this device and sent together as one pull request. On a phone the three panes come one at a time.
import { useMemo, useState } from 'react';
import { DECKS, deckText, repoPath, type Deck } from '../notes';
import { LISTS, type CollectionList } from '../collections';
import { cardsForNode, groupById, placesIn, type CardRef } from '../cards';
import { useChanges, pendingText, pendingFact, type Change } from '../basket';
import { cardBlock } from '../notes';
import { FactsEditor, RequestEditor, TextEditor } from '../components/CardEditor';
import { MyChanges } from '../components/MyChanges';
import { Icon } from '../components/Icons';
import { reloadApp, saveDeviceDeck } from '../srs';
import { whereOf } from '../components/EditCard';
import type { Dataset, Place } from '../types';

type Pick = { kind: 'deck'; deck: Deck } | { kind: 'list'; list: CollectionList };
interface Folder { name: string; folders: Map<string, Folder>; items: Pick[] }
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const plain = (s: string) => s.replace(/\{\{(?:c\d+::)?((?:[^|{}]|\{[^{}]*\})*)(?:\|[^}]*)?\}\}/g, '[$1]').replace(/^[-*]\s+/, '');
const LAST = 'geoquest:browse';

/** Subjects › folders › decks, from the deck files and the collection lists (in their file order). */
function buildTree(): Folder {
  const root: Folder = { name: '', folders: new Map(), items: [] };
  const at = (path: string[]) => path.reduce((f, n) => f.folders.get(n) ?? f.folders.set(n, { name: n, folders: new Map(), items: [] }).get(n)!, root);
  for (const d of DECKS) at([d.subject, ...d.path]).items.push({ kind: 'deck', deck: d });
  for (const l of LISTS) at([l.subject, ...l.path]).items.push({ kind: 'list', list: l });
  root.folders = new Map([...root.folders].sort(([a], [b]) => a.localeCompare(b))); // subjects A to Z
  return root;
}
const pickId = (p: Pick) => (p.kind === 'deck' ? p.deck.id : p.list.id);
const pickTitle = (p: Pick) => (p.kind === 'deck' ? p.deck.title : p.list.title);

export function Browse({ ds, back, startCards }: { ds: Dataset; back: () => void; startCards: (cards: CardRef[]) => void }) {
  const tree = useMemo(buildTree, []);
  const all = useMemo(() => { const out: Pick[] = []; const walk = (f: Folder) => { out.push(...f.items); f.folders.forEach(walk); }; walk(tree); return out; }, [tree]);
  const [pickKey, setPickKey] = useState<string | null>(() => { try { return localStorage.getItem(LAST); } catch { return null; } });
  const pick = all.find(p => pickId(p) === pickKey) ?? null;
  const [open, setOpen] = useState<Set<string>>(() => new Set(pick ? [pick.kind === 'deck' ? pick.deck.subject : pick.list.subject] : []));
  const [card, setCard] = useState<string | null>(null); // a bullet line ("L12") or a place id
  const [q, setQ] = useState('');
  const [pane, setPane] = useState<'decks' | 'cards' | 'card'>(pick ? 'cards' : 'decks'); // which pane a phone shows
  const changes = useChanges();
  const choose = (p: Pick) => { setPickKey(pickId(p)); setCard(null); setPane('cards'); try { localStorage.setItem(LAST, pickId(p)); } catch { /* ignore */ } };
  const toggle = (k: string) => { const n = new Set(open); if (n.has(k)) n.delete(k); else n.add(k); setOpen(n); };

  // Search: across every deck while you type, else the chosen deck's cards.
  const hits = useMemo(() => {
    const w = fold(q.trim()); if (w.length < 2) return null;
    const out: { pick: Pick; line?: number; place?: Place; text: string }[] = [];
    for (const p of all) {
      if (p.kind === 'deck') { for (const r of rows(p.deck)) if (fold(r.text + ' ' + (r.context ?? '')).includes(w)) out.push({ pick: p, line: r.line, text: r.text }); }
      else for (const pl of placesIn(ds, p.list.id)) if (fold(pl.name + ' ' + (pl.artists ?? []).join(' ')).includes(w)) out.push({ pick: p, place: pl, text: pl.name });
      if (out.length > 200) break;
    }
    return out;
  }, [q, all, ds]);

  const folderView = (f: Folder, key: string, depth: number): JSX.Element => (
    <div key={key} className="br-folder">
      {f.name && <button className="br-fold" style={{ paddingLeft: `${0.4 + depth * 0.8}rem` }} onClick={() => toggle(key)} aria-expanded={open.has(key)}>
        <span className={'br-chev' + (open.has(key) ? ' up' : '')}>›</span> {f.name}</button>}
      {(!f.name || open.has(key)) && <>
        {[...f.folders.values()].map(c => folderView(c, key + '/' + c.name, depth + (f.name ? 1 : 0)))}
        {f.items.map(p => <button key={pickId(p)} className={'br-deck' + (pickKey === pickId(p) ? ' on' : '')} style={{ paddingLeft: `${1.4 + depth * 0.8}rem` }} onClick={() => choose(p)}>
          <Icon name={p.kind === 'deck' ? 'book' : 'image'} size={13} /> <span className="grow">{pickTitle(p)}</span>
          {changes.some(c => (p.kind === 'deck' && c.kind === 'text' && c.path === repoPath(p.deck.file)) || (p.kind === 'list' && c.kind === 'fact' && placesIn(ds, p.list.id).some(x => (x.qid ?? x.id) === c.qid))) && <i className="br-dot" title="Has changes waiting" />}
        </button>)}
      </>}
    </div>
  );

  return (
    <div className={'browse pane-' + pane}>
      <div className="br-head">
        <button className="crumb back" onClick={back}>‹ Library</button>
        <h1>Browse</h1>
        <label className="br-search"><Icon name="search" size={15} /><input placeholder="Find a card in any deck" value={q} onChange={e => setQ(e.target.value)} /></label>
        <nav className="br-tabs seg">{(['decks', 'cards', 'card'] as const).map(p => <button key={p} className={pane === p ? 'on' : ''} disabled={p === 'cards' ? !pick && !hits : p === 'card' && !card} onClick={() => setPane(p)}>{p === 'decks' ? 'Decks' : p === 'cards' ? 'Cards' : 'Card'}</button>)}</nav>
      </div>
      <div className="br-grid">
        <aside className="br-left">
          <div className="br-tree">{folderView(tree, '', 0)}</div>
          <MyChanges onOpen={c => openChange(c)} />
        </aside>
        <section className="br-mid">
          {hits ? <>
            <p className="muted small">{hits.length > 200 ? 'More than 200' : hits.length} card{hits.length === 1 ? '' : 's'} with “{q.trim()}”</p>
            <ul className="br-list">{hits.map((h, i) => <li key={i}><button className={'br-row' + (pickKey === pickId(h.pick) && card === (h.line ? 'L' + h.line : h.place?.id) ? ' on' : '')} onClick={() => { setPickKey(pickId(h.pick)); setCard(h.line ? 'L' + h.line : h.place!.id); setPane('card'); }}>
              <span className="grow">{h.text}</span><small className="muted">{pickTitle(h.pick)}</small></button></li>)}</ul>
          </> : !pick ? <p className="muted">Choose a deck on the left to see its cards.</p>
            : pick.kind === 'deck' ? <DeckCards deck={pick.deck} sel={card} onSel={l => { setCard(l); setPane('card'); }} />
            : <ListCards ds={ds} list={pick.list} sel={card} onSel={id => { setCard(id); setPane('card'); }} />}
        </section>
        <section className="br-right">
          {!pick || !card ? <p className="muted">Choose a card to edit it and see how it will look.</p>
            : pick.kind === 'deck' ? <DeckCard key={pick.deck.id + card} ds={ds} deck={pick.deck} line={+card.slice(1)} startCards={startCards} />
            : <ListCard key={card} ds={ds} list={pick.list} id={card} startCards={startCards} />}
        </section>
      </div>
    </div>
  );

  function openChange(c: Change) {
    if (c.kind === 'text') {
      const p = all.find(x => x.kind === 'deck' && repoPath(x.deck.file) === c.path); if (!p || p.kind !== 'deck') return;
      const text = deckText(p.deck) ?? '', at = text.indexOf(c.oldText); if (at < 0) return;
      setPickKey(pickId(p)); setCard('L' + (text.slice(0, at).split('\n').length)); setPane('card');
    } else if (c.kind === 'fact') {
      const p = all.find(x => x.kind === 'list' && placesIn(ds, x.list.id).some(y => (y.qid ?? y.id) === c.qid)); if (!p || p.kind !== 'list') return;
      setPickKey(pickId(p)); setCard(placesIn(ds, p.list.id).find(y => (y.qid ?? y.id) === c.qid)!.id); setPane('card');
    }
  }
}

/** A deck's cards, one row per bullet (a bullet with three blanks is one row: it's edited as one). */
function rows(deck: Deck) {
  const text = deckText(deck);
  const ls = text?.split('\n') ?? [];
  const seen = new Map<number, { line: number; text: string; context: string | null; n: number; picture: boolean }>();
  for (const { card } of deck.cards) {
    const l = card.line ?? 0, r = seen.get(l);
    if (r) { r.n++; continue; }
    seen.set(l, { line: l, text: plain((ls[l - 1] ?? card.pre).trim()), context: card.context, n: 1, picture: !!card.picture });
  }
  return [...seen.values()];
}

function DeckCards({ deck, sel, onSel }: { deck: Deck; sel: string | null; onSel: (line: string) => void }) {
  useChanges(); // re-draw when a change is saved (the dot beside an edited card)
  const rs = rows(deck), path = repoPath(deck.file), text = deckText(deck);
  let last: string | null | undefined;
  return <>
    <div className="br-deckhead"><b>{deck.title}</b><small className="muted">{deck.subject}{deck.path.length ? ' › ' + deck.path.join(' › ') : ''} · {deck.cards.length} cards{deck.device ? ' · on this device' : ''}</small></div>
    {!text && <p className="note small">This deck is built by the app from its own data, so its cards can't be edited here.</p>}
    <ul className="br-list">{rs.map(r => {
      const head = r.context !== last ? (last = r.context) : undefined;
      const lines = text?.split('\n') ?? [], [a, b] = text ? cardBlock(text, r.line) : [0, 0];
      const waiting = text && pendingText(path, lines.slice(a, b).join('\n'));
      return <li key={r.line}>
        {head && <h4 className="muted small br-ctx">{head}</h4>}
        <button className={'br-row' + (sel === 'L' + r.line ? ' on' : '')} onClick={() => onSel('L' + r.line)}>
          <span className="grow">{r.text}</span>
          {r.n > 1 && <small className="muted">{r.n} cards</small>}
          {r.picture && <Icon name="image" size={13} />}
          {waiting && <i className="br-dot" title="Change waiting" />}
        </button></li>;
    })}</ul>
  </>;
}

function ListCards({ ds, list, sel, onSel }: { ds: Dataset; list: CollectionList; sel: string | null; onSel: (id: string) => void }) {
  useChanges();
  const ps = placesIn(ds, list.id);
  return <>
    <div className="br-deckhead"><b>{list.title}</b><small className="muted">{list.subject}{list.path.length ? ' › ' + list.path.join(' › ') : ''} · {ps.length} entries, from Wikipedia</small></div>
    <ul className="br-list">{ps.map(p => <li key={p.id}><button className={'br-row' + (sel === p.id ? ' on' : '')} onClick={() => onSel(p.id)}>
      <span className="grow">{p.name}{p.artists?.length ? <small className="muted"> · {p.artists.join(', ')}</small> : null}</span>
      {!(p.image || p.imageUrl) && <small className="muted" title="No picture yet">no picture</small>}
      {pendingFact(p.qid ?? p.id) && <i className="br-dot" title="Change waiting" />}
    </button></li>)}</ul>
  </>;
}

/** The refs for some cards, to study them (Preview as a real card). */
const refsOf = (ds: Dataset, groupId: string, ids: string[]) => { const g = groupById(groupId); return g ? g.topics.flatMap(t => cardsForNode(ds, `${groupId}/${t.id}`)).filter(r => ids.includes(r.country.id)) : []; };

function DeckCard({ ds, deck, line, startCards }: { ds: Dataset; deck: Deck; line: number; startCards: (c: CardRef[]) => void }) {
  const text = deckText(deck);
  const [saved, setSaved] = useState(false);
  const ids = deck.cards.filter(c => c.card.line === line).map(c => c.id);
  const refs = refsOf(ds, 'n-' + deck.id, ids);
  const study = refs.length > 0 && <button className="btn small" onClick={() => startCards(refs)} title="Study this card as it is in the app now (your changes show once they're merged)"><Icon name="play" size={14} /> Study it</button>;
  if (!text) return <><RequestEditor where={`${deck.title} (line ${line})`} />{study}</>;
  const toDevice = (next: string) => { const ls = text.split('\n'), [a, b] = cardBlock(text, line); saveDeviceDeck(deck.file, [...ls.slice(0, a), ...next.split('\n'), ...ls.slice(b)].join('\n')); reloadApp(); };
  return <>
    <div className="br-cardhead"><small className="muted">{deck.title} · line {line}</small>{study}</div>
    <TextEditor autoSave deck={deck} text={text} line={line} onSaved={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}
      footer={({ dirty, ok, save, text: t }) => <div className="row edit-actions">
        {saved && <span className="muted small"><Icon name="check" size={14} /> Saved</span>}
        <button className="btn primary" disabled={!dirty || !ok} onClick={deck.device ? () => toDevice(t ?? '') : save}><Icon name="save" size={15} /> {deck.device ? 'Save on this device' : 'Save change'}</button>
      </div>} />
  </>;
}

function ListCard({ ds, list, id, startCards }: { ds: Dataset; list: CollectionList; id: string; startCards: (c: CardRef[]) => void }) {
  const place = placesIn(ds, list.id).find(p => p.id === id);
  const [saved, setSaved] = useState(false);
  if (!place) return null;
  const refs = refsOf(ds, list.id, [place.id]);
  return <>
    <div className="br-cardhead"><small className="muted">{whereOf(place)}{place.qid ?? place.id ? ` · ${place.qid ?? place.id}` : ''}</small>
      {refs.length > 0 && <button className="btn small" onClick={() => startCards(refs)}><Icon name="play" size={14} /> Study it</button>}</div>
    <FactsEditor autoSave place={place} where={whereOf(place)} onSaved={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}
      footer={({ dirty, ok, save }) => <div className="row edit-actions">
        {saved && <span className="muted small"><Icon name="check" size={14} /> Saved</span>}
        <button className="btn primary" disabled={!dirty || !ok} onClick={save}><Icon name="save" size={15} /> Save change</button>
      </div>} />
  </>;
}
