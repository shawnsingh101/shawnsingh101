// Philosophy as a skill tree (prototype). One node per thinker, joined to the thinker they came from, time running down.
// A face stays grey until you know some of that thinker's cards, then fills with its branch's colour; the line above a node
// colours in once you've started it. Tap a node for its decks. Panning and zooming use d3-zoom, like the maps.
import { useEffect, useMemo, useRef, useState } from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import { BRANCH, BRANCHES, THINKERS, type Thinker } from '../philosophyTree';
import { DECKS } from '../notes';
import { groupById, nodeId } from '../cards';
import { isUnlocked, nodeStats, useProgress } from '../srs';
import { wikiThumb } from '../data';
import { Icon } from './Icons';
import type { Dataset } from '../types';

interface N { id: string; label: string; wiki: string; parent: string | null; also: string[]; color: string; decks: { title: string; node: string }[]; x: number; y: number; depth: number; kids: N[] }

const COL = 88, ROW = 96, R = 24, PER = 6, HEAD = 70;
const ERA_NAMES = ['Before Socrates', 'Athens and the schools of living', 'Late antiquity and the Middle Ages', 'The Renaissance and the Enlightenment', 'The nineteenth century', 'The twentieth century and today'];
const prefix = (t: string) => t.split(':')[0].trim();
const plain = (s: string) => s.replace(/\s*\(.*\)$/, '');

/** The thinkers with their decks, laid out as a tidy tree (a node sits over the middle of its children). */
function build(): { nodes: N[]; width: number; height: number; bands: { name: string; y: number; rows: number }[] } {
  const by = new Map<string, N>();
  const known = new Set<string>();
  const list: Thinker[] = [...THINKERS];
  const names = (t: Thinker) => new Set([t.id, t.label, plain(t.wiki ?? t.id)]);
  const decksOf = (t: Thinker) => {
    const ns = names(t);
    return DECKS.filter(d => (d.subject === 'Philosophy' || d.shelves.includes('Philosophy')) && ns.has(prefix(d.title))
      || (t.id === 'Nietzsche' && d.subject === 'Philosophy' && d.path[0] === 'Friedrich Nietzsche'));
  };
  for (const t of list) for (const d of decksOf(t)) known.add(d.id);
  // A Philosophy deck whose thinker isn't in the list yet still shows: under "More thinkers".
  const strays = new Map<string, Thinker>();
  for (const d of DECKS) {
    if (d.subject !== 'Philosophy' || known.has(d.id) || /^(Ancient Greek thinkers)$/.test(d.title)) continue;
    if (['Movements', 'Big questions'].includes(d.path[0])) continue;
    const k = prefix(d.title); if (!strays.has(k)) strays.set(k, { id: k, label: k, from: null, branch: 'more' });
  }
  list.push(...strays.values());
  // The trunk is an invisible root, so thinkers without a teacher hang from it.
  const root: N = { id: '·', label: 'Philosophy', wiki: '', parent: null, also: [], color: BRANCH.get('nature')!.color, decks: [], x: 0, y: 0, depth: 0, kids: [] };
  for (const t of list) {
    const decks = decksOf(t).concat(strays.has(t.id) ? DECKS.filter(d => d.subject === 'Philosophy' && prefix(d.title) === t.id) : []);
    const uniq = [...new Map(decks.map(d => [d.id, d])).values()];
    const gid = (d: (typeof DECKS)[number]) => { const g = groupById('n-' + d.id); return g ? nodeId(g.id, g.topics[0].id) : null; };
    by.set(t.id, { id: t.id, label: t.label, wiki: t.wiki ?? t.id, parent: t.from, also: t.also ?? [], color: '', decks: uniq.map(d => ({ title: d.title, node: gid(d) })).filter((d): d is { title: string; node: string } => !!d.node), x: 0, y: 0, depth: 0, kids: [] });
  }
  const colorOf = (t: Thinker): string => {
    if (t.branch) return BRANCH.get(t.branch)!.color;
    const up = t.from ? list.find(x => x.id === t.from) : undefined;
    return up ? colorOf(up) : BRANCH.get('more')!.color;
  };
  for (const t of list) by.get(t.id)!.color = colorOf(t);
  // Eras, top to bottom. Inside an era, thinkers are packed into a grid and grouped by branch, so each colour sits together.
  const nineteenth = new Set(['Fichte', 'Schelling', 'Hegel', 'Schopenhauer', 'Kierkegaard', 'Marx', 'Nietzsche', 'Bergson', 'Bentham', 'Mill', 'Peirce', 'James', 'Dewey']);
  const idx = (id: string) => THINKERS.findIndex(t => t.id === id);
  const eraOf = (id: string): number => {
    const i = idx(id);
    if (i < 0) return ERA_NAMES.length - 1;
    if (i < idx('Socrates')) return 0;
    if (i < idx('Plotinus')) return 1;
    if (i < idx('Machiavelli')) return 2;
    if (nineteenth.has(id)) return 4;
    if (i < idx('Frege')) return 3;
    return 5;
  };
  const order = new Map(BRANCHES.map((b, i) => [b.color, i]));
  const all = [...by.values()];
  const bands: { name: string; y: number; rows: number }[] = [];
  let y = 0;
  ERA_NAMES.forEach((name, e) => {
    const inEra = all.filter(n => eraOf(n.id) === e).sort((a, b) => (order.get(a.color) ?? 99) - (order.get(b.color) ?? 99) || idx(a.id) - idx(b.id));
    if (!inEra.length) return;
    const rows = Math.ceil(inEra.length / PER);
    inEra.forEach((n, i) => { const c = i % PER, r = Math.floor(i / PER); const inRow = Math.min(PER, inEra.length - r * PER); n.x = (c + (PER - inRow) / 2 + 0.5) * COL; n.y = y + HEAD + r * ROW; n.depth = e; });
    bands.push({ name, y, rows }); y += HEAD + rows * ROW + 14;
  });
  return { nodes: [root, ...all], width: PER * COL, height: y, bands };
}

function Face({ n, f, delay }: { n: N; f: number; delay: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { let live = true; const t = setTimeout(() => wikiThumb(n.wiki.replace(/ /g, '_')).then(u => { if (live && u) setSrc(u); }), delay); return () => { live = false; clearTimeout(t); }; }, [n.wiki, delay]);
  const initials = n.label.split(/[ ,]+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('');
  return (
    <g>
      <circle r={R - 3} fill={f > 0 ? n.color : '#c9c5bd'} opacity={f > 0 ? 0.28 + f * 0.5 : 1} />
      {src ? <image href={src} x={-(R - 3)} y={-(R - 3)} width={(R - 3) * 2} height={(R - 3) * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#face-clip)" style={{ filter: `grayscale(${1 - f}) ${f > 0 ? '' : 'opacity(.75)'}` }} /> : <text className="st-initials" textAnchor="middle" dy=".35em">{initials}</text>}
    </g>
  );
}

export function SkillTree({ ds, onOpen }: { ds: Dataset; onOpen: (node: string) => void }) {
  const p = useProgress();
  const { nodes, width, height, bands } = useMemo(build, []);
  const byId = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes]);
  // Not memoized on `p`: progress is updated in place, so the same object can hold new answers.
  const stats = (() => {
    const m = new Map<string, { f: number; known: number; total: number; due: number; mastered: number; open: boolean }>();
    for (const n of nodes) {
      let known = 0, total = 0, due = 0, mastered = 0, open = n.decks.length === 0;
      for (const d of n.decks) { const s = nodeStats(ds, p, d.node); known += s.known; total += s.total; due += s.due; mastered += s.mastered; if (isUnlocked(ds, p, d.node)) open = true; }
      m.set(n.id, { f: total ? known / total : 0, known, total, due, mastered, open });
    }
    return m;
  })();
  const [pick, setPick] = useState<N | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), g = useRef<SVGGElement>(null), zb = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const PAD = 0, W = width + PAD * 2, H = height + PAD * 2;
  const fitTo = (cx: number, cy: number, k: number, ms = 450, mid = false) => {
    const el = box.current; if (!el || !svg.current || !zb.current) return;
    const t = zoomIdentity.translate(el.clientWidth / 2 - (cx + PAD) * k, (cy === 0 ? 12 + 0 : el.clientHeight / (mid ? 2 : 3)) - (cy + PAD) * k).scale(k);
    select(svg.current).transition().duration(ms).call(zb.current.transform, t);
  };
  useEffect(() => {
    if (!svg.current || !g.current || !box.current) return;
    const z = zoom<SVGSVGElement, unknown>().scaleExtent([0.25, 2.2]).on('zoom', e => g.current!.setAttribute('transform', e.transform.toString()));
    zb.current = z; select(svg.current).call(z).on('dblclick.zoom', null);
    const k = Math.min(1.1, box.current.clientWidth / (width + 40));
    select(svg.current).call(z.transform, zoomIdentity.translate(box.current.clientWidth / 2 - (width / 2) * k, 12).scale(k));
  }, [nodes]);
  const nextUp = () => {
    const cand = nodes.filter(n => n.decks.length && (stats.get(n.id)!.f < 0.5) && (stats.get(n.id)!.known > 0 || !n.parent || (stats.get(n.parent)?.f ?? 1) >= 0.5));
    const t = cand.sort((a, b) => stats.get(b.id)!.known - stats.get(a.id)!.known || a.depth - b.depth)[0] ?? nodes[1];
    fitTo(t.x, t.y, 1.1);
  };
  const tap = (n: N) => { if (!n.decks.length) return; if (n.decks.length === 1) onOpen(n.decks[0].node); else setPick(n); };
  const edge = (a: N, b: N) => { const my = (a.y + b.y) / 2; return `M${a.x},${a.y + R} C${a.x},${my} ${b.x},${my} ${b.x},${b.y - R}`; };

  return (
    <div className="skilltree">
      <div className="st-bar">
        <button className="btn small" onClick={nextUp}><Icon name="play" size={14} /> Next up</button>
        <button className="btn small" onClick={() => { const k = Math.min(1.1, (box.current?.clientWidth ?? 600) / (W + 24)); fitTo(width / 2, 0, k, 500, false); }}>Fit to screen</button>
        <button className="btn small icon-btn" aria-label="Zoom in" onClick={() => svg.current && zb.current && select(svg.current).transition().duration(200).call(zb.current.scaleBy, 1.4)}>+</button>
        <button className="btn small icon-btn" aria-label="Zoom out" onClick={() => svg.current && zb.current && select(svg.current).transition().duration(200).call(zb.current.scaleBy, 1 / 1.4)}>−</button>
      </div>
      <div className="st-canvas" ref={box}>
        <svg ref={svg} width="100%" height="100%" role="img" aria-label="Philosophy skill tree: thinkers joined to the thinkers they came from, time running down">
          <defs><clipPath id="face-clip"><circle r={R - 3} /></clipPath></defs>
          <g ref={g}><g transform={`translate(${PAD},${PAD})`}>
            {bands.map(b => <g key={b.name}><rect x={-8} y={b.y + 4} width={width + 16} height={HEAD + b.rows * ROW - 4} rx={14} className="st-band" /><text x={8} y={b.y + 30} className="st-era">{b.name}</text></g>)}
            {nodes.filter(n => n.id !== '·' && n.parent && byId.has(n.parent)).map(n => {
              const up = byId.get(n.parent!)!, s = stats.get(n.id)!, lit = s.known > 0, hot = n.id === focus;
              if (!lit && !hot) return null;
              return <path key={'e' + n.id} d={edge(up, n)} className={'st-edge' + (lit ? ' lit' : '') + (hot ? ' hot' : '')} style={{ stroke: n.color }} />;
            })}
            {nodes.filter(n => n.id === focus).flatMap(n => n.also.filter(a => byId.has(a)).map(a => {
              const u = byId.get(a)!;
              return <path key={'a' + n.id + a} d={edge(u, n)} className="st-also" style={{ stroke: n.color }} />;
            }))}
            {nodes.filter(n => n.id !== '·').map((n, i) => {
              const s = stats.get(n.id)!, C = 2 * Math.PI * (R + 1.5), done = s.total > 0 && s.mastered === s.total, locked = !s.open;
              const ready = !locked && s.known === 0 && (n.parent === null || (stats.get(n.parent)?.f ?? 0) >= 0.5);
              return (
                <g key={n.id} transform={`translate(${n.x},${n.y})`} className={'st-node' + (locked ? ' locked' : '') + (ready ? ' ready' : '') + (n.decks.length ? '' : ' empty')} onClick={() => { setFocus(n.id); tap(n); }} onPointerEnter={() => setFocus(n.id)} onPointerLeave={() => setFocus(null)} role="button" tabIndex={0} aria-label={`${n.label}: ${s.known} of ${s.total} known`}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') tap(n); }}>
                  <circle r={R + 1.5} className="st-track" />
                  {s.f > 0 && <circle r={R + 1.5} className="st-ring" style={{ stroke: n.color, strokeDasharray: `${s.f * C} ${C}` }} transform="rotate(-90)" />}
                  <Face n={n} f={s.f} delay={i * 30} />
                  {locked && <g className="st-lock" transform={`translate(${R - 6},${R - 6})`}><circle r="9" /><path d="M-3,-1.5 v-2 a3,3 0 0 1 6,0 v2 M-4,-1.5 h8 v6 h-8 z" /></g>}
                  {done && <circle className="st-gem" cx={R - 3} cy={-(R - 3)} r="6" />}
                  {s.due > 0 && <g transform={`translate(${-(R - 2)},${-(R - 2)})`}><circle r="8" className="st-due" /><text textAnchor="middle" dy=".35em" className="st-duen">{s.due > 99 ? '99+' : s.due}</text></g>}
                  <text className="st-label" y={R + 15} textAnchor="middle">{n.label.length > 16 ? <><tspan x="0">{n.label.slice(0, n.label.lastIndexOf(' ', 16) > 0 ? n.label.lastIndexOf(' ', 16) : 16)}</tspan><tspan x="0" dy="1.05em">{n.label.slice(n.label.lastIndexOf(' ', 16) > 0 ? n.label.lastIndexOf(' ', 16) + 1 : 16)}</tspan></> : n.label}</text>
                </g>
              );
            })}
          </g></g>
        </svg>
      </div>
      <div className="st-legend">
        {BRANCHES.filter(b => b.id !== 'more' || nodes.some(n => n.color === b.color && n.id !== '·' && !THINKERS.some(t => t.id === n.id))).map(b => <span key={b.id}><i style={{ background: b.color }} />{b.name}</span>)}
        <span className="muted">Grey face: not started · colour grows as you learn · ring = share known · point at or tap a thinker to see who they came from (solid) and who else shaped them (dotted)</span>
      </div>
      {pick && (
        <div className="sheet st-pick" role="dialog">
          <button className="btn ghost close icon-btn" onClick={() => setPick(null)} aria-label="Close"><Icon name="x" /></button>
          <h2>{pick.label}</h2>
          <p className="muted small">{stats.get(pick.id)!.known} of {stats.get(pick.id)!.total} cards known</p>
          <div className="st-decks">{pick.decks.map(d => { const s = nodeStats(ds, p, d.node); return (
            <button key={d.node} className="deck-row" onClick={() => { setPick(null); onOpen(d.node); }}>
              <span className="grow"><b>{d.title}</b></span>
              <span className="skill-meta">{s.due > 0 && <b className="due-pill">{s.due} due</b>}<small>{s.known}/{s.total}</small></span>
            </button>); })}</div>
        </div>
      )}
    </div>
  );
}
