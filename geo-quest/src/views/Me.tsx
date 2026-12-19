// Me: progress across everything you learn. Two measures per area:
//   covered = share of its cards you know (reviewed and spaced out at least a few days),
//   memory  = how likely you are to remember the cards you've started, right now (FSRS retrievability).
// Strong and weak areas, then the weakest decks with a one-tap session, and a calendar of study days.
import { useMemo, useState } from 'react';
import { GROUPS, cardsForNode, nodeId, sectionChain, type CardRef } from '../cards';
import { SUBJECTS, DISTRICTS } from '../subjects';
import { LevelProgress } from '../components/Level';
import { Report } from './Report';
import { level, scheduler, State, streak, useProgress, type Progress } from '../srs';
import { Icon, type IconName } from '../components/Icons';
import type { Dataset } from '../types';

interface Stat { total: number; started: number; known: number; memSum: number; due: number }
const empty = (): Stat => ({ total: 0, started: 0, known: 0, memSum: 0, due: 0 });
const add = (a: Stat, b: Stat) => { a.total += b.total; a.started += b.started; a.known += b.known; a.memSum += b.memSum; a.due += b.due; };
const pct = (n: number) => `${Math.round(n * 100)}%`;
const pctFine = (n: number) => (n > 0 && n < 0.01 ? '<1%' : pct(n));
const covered = (s: Stat) => (s.total ? s.known / s.total : 0);
const memory = (s: Stat) => (s.started ? s.memSum / s.started : 0);

function statOf(cards: CardRef[], p: Progress, now: Date): Stat {
  const s = empty();
  for (const c of cards) {
    s.total++;
    const r = p.cards[c.id];
    if (!r || r.c.state === State.New) continue;
    s.started++;
    if (level(p, c.id) >= 2) s.known++;
    s.memSum += scheduler.get_retrievability(r.c, now, false);
    if (r.c.due <= now) s.due++;
  }
  return s;
}

export function Me({ ds, startStudy }: { ds: Dataset; startStudy: (nodes?: string[]) => void }) {
  const p = useProgress();
  const [open, setOpen] = useState<string | null>(null);
  const [view, setView] = useState<'overview' | 'reports'>('overview');
  const data = useMemo(() => {
    const now = new Date();
    // Every deck (node), its stats, and where it sits.
    const nodes = GROUPS.flatMap(g => g.topics.map(t => {
      const id = nodeId(g.id, t.id), s = statOf(cardsForNode(ds, id), p, now);
      return { id, g, name: g.topics.length > 1 ? `${g.name} · ${t.name}` : g.name, top: sectionChain(g.section)[0], sec: g.section, s };
    })).filter(n => n.s.total);
    const subjects = SUBJECTS.map(sub => {
      const tops = sub.sections();
      const mine = nodes.filter(n => tops.includes(n.top));
      const s = empty(); mine.forEach(n => add(s, n.s));
      // one level down: the subject's own sections (continents, Physical geography, History of China…)
      // Its parts, one level down: Geography's continents and themes; a notes subject's first-level sections or decks.
      const parts = tops.length > 1
        ? tops.map(sec => { const ss = empty(); mine.filter(n => n.top === sec).forEach(n => add(ss, n.s)); return { sec, s: ss }; })
        : [...new Set(mine.map(n => sectionChain(n.sec)[1] ?? n.name))].map(sec => { const ss = empty(); mine.filter(n => (sectionChain(n.sec)[1] ?? n.name) === sec).forEach(n => add(ss, n.s)); return { sec, s: ss }; });
      return { sub, s, parts };
    }).filter(x => x.s.total);
    const weakest = nodes.filter(n => n.s.started >= 3).sort((a, b) => memory(a.s) - memory(b.s)).slice(0, 6);
    const all = empty(); nodes.forEach(n => add(all, n.s));
    return { subjects, weakest, all };
  }, [ds, p]);

  const days = Object.entries(p.days);
  const last30 = days.filter(([d]) => Date.now() - Date.parse(d) < 30 * 864e5).reduce((a, [, v]) => a + v.reviews + v.fresh, 0);

  return (
    <div className="me">
      <div className="me-head no-print">
        <h1>Me</h1>
        <div className="seg" role="tablist" aria-label="Me">
          {([['overview', 'Overview'], ['reports', 'Reports']] as const).map(([v, l]) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{l}</button>)}
        </div>
      </div>
      {view === 'reports' ? <Report ds={ds} /> : <>
      <p className="muted">How much of each area you know, and how well you remember it right now. <b>Covered</b>: cards you know, of all there are. <b>Memory</b>: the chance you'd recall the cards you've started, today.</p>
      <div className="me-totals">
        <div><b>{data.all.known.toLocaleString('en-US')}</b><small>cards known</small></div>
        <div><b>{data.all.started.toLocaleString('en-US')}</b><small>started</small></div>
        <div><b>{data.all.started ? pct(memory(data.all)) : '–'}</b><small>memory</small></div>
        <div><b>{streak(p)}</b><small>day streak</small></div>
        <div><b>{last30.toLocaleString('en-US')}</b><small>cards in 30 days</small></div>
        {p.settings.gamify && <div><b>{p.xp.toLocaleString('en-US')}</b><small>XP</small></div>}
      </div>
      <div className="me-top">
        {p.settings.gamify && <LevelProgress />}
        <section className="me-days"><h2>Study days</h2><Calendar p={p} /></section>
      </div>
      <div className="me-grid">
        <Radar total={data.all.known} selected={open} onPick={id => setOpen(open === id ? null : id)} items={[...data.subjects].sort((x, y) => { const k = (n: string) => { const i = DISTRICTS.findIndex(d => d.subjects.includes(n)); return i < 0 ? 99 : i * 100 + DISTRICTS[i].subjects.indexOf(n); }; return k(x.sub.name) - k(y.sub.name); }).map(x => ({ id: x.sub.id, name: x.sub.name, icon: x.sub.icon, a: covered(x.s), b: memory(x.s), started: x.s.started > 0, known: x.s.known, cards: x.s.total }))} />
        <div className="me-subjects">
          {data.subjects.map(({ sub, s, parts }) => (
            <div key={sub.id} className="me-row-wrap">
              <button className="me-row" onClick={() => setOpen(open === sub.id ? null : sub.id)} aria-expanded={open === sub.id}>
                <span className="me-name"><Icon name={sub.icon} size={16} />{sub.name}</span>
                <Bars c={covered(s)} m={s.started ? memory(s) : null} />
                <small className="muted">{pctFine(covered(s))} covered{s.started ? ` · ${pct(memory(s))} memory` : ''}{s.due ? ` · ${s.due} due` : ''}<br />{s.known.toLocaleString('en-US')} of {s.total.toLocaleString('en-US')} cards</small>
              </button>
              {open === sub.id && <div className="me-parts">
                {parts.map(({ sec, s: ps }) => (
                  <div key={sec} className="me-row small"><span className="me-name">{sec}</span><Bars c={covered(ps)} m={ps.started ? memory(ps) : null} /><small className="muted">{ps.known}/{ps.total}</small></div>
                ))}
              </div>}
            </div>
          ))}
        </div>
      </div>
      {data.weakest.length > 0 && <section>
        <h2>Weakest decks</h2>
        <p className="muted small">The decks you've started that you'd remember least today. One tap reviews them.</p>
        <div className="me-weak">
          {data.weakest.map(n => (
            <button key={n.id} className="me-weak-card" onClick={() => startStudy([n.id])}>
              <b>{n.name}</b><small className="muted">{n.top !== n.sec ? `${n.top} › ` : ''}{n.sec}</small>
              <span className="me-weak-mem">{pct(memory(n.s))} memory · {n.s.started} started{n.s.due ? ` · ${n.s.due} due` : ''}</span>
            </button>
          ))}
        </div>
      </section>}
      </>}
    </div>
  );
}

function Bars({ c, m }: { c: number; m: number | null }) {
  return (
    <span className="me-bars" title={`Covered ${pct(c)}${m != null ? ` · memory ${pct(m)}` : ''}`}>
      <span className="me-bar"><i className="cov" style={{ width: pct(c) }} /></span>
      <span className="me-bar"><i className="mem" style={{ width: m == null ? 0 : pct(m) }} /></span>
    </span>
  );
}

/**
 * Strengths at a glance, as a wheel: one wedge per subject, grouped by district (the coloured arc outside). A wedge's bar
 * grows outward with how much you cover (square-root scale, so early progress shows); the accent tick is memory. Tap a wedge
 * for its numbers in the middle and its row below.
 */
function Radar({ items, onPick, selected, total }: { items: { id: string; name: string; icon: IconName; a: number; b: number; started: boolean; known: number; cards: number }[]; onPick: (id: string) => void; selected: string | null; total: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const n = items.length;
  if (n < 3) return null;
  const c = 230, r0 = 66, r1 = 168, rIcon = 187, rArc = 206, slot = 360 / n, gap = Math.min(1.6, slot * 0.14);
  const polar = (r: number, deg: number) => { const t = ((deg - 90) * Math.PI) / 180; return [c + r * Math.cos(t), c + r * Math.sin(t)]; };
  const wedge = (ra: number, rb: number, d0: number, d1: number) => {
    const [x0, y0] = polar(rb, d0), [x1, y1] = polar(rb, d1), [x2, y2] = polar(ra, d1), [x3, y3] = polar(ra, d0), big = d1 - d0 > 180 ? 1 : 0;
    return `M${x0},${y0} A${rb},${rb} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${ra},${ra} 0 ${big} 0 ${x3},${y3} Z`;
  };
  const arc = (r: number, d0: number, d1: number) => { const [x0, y0] = polar(r, d0), [x1, y1] = polar(r, d1); return `M${x0},${y0} A${r},${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
  const dist = (name: string) => DISTRICTS.find(d => d.subjects.includes(name));
  const focus = items.find(i => i.id === (hover ?? selected));
  return (
    <figure className="me-radar me-wheel">
      <svg viewBox="0 0 460 460" role="img" aria-label="Strength by subject">
        {[0.25, 0.5, 0.75].map(f => <circle key={f} cx={c} cy={c} r={r0 + (r1 - r0) * f} className="ring" />)}
        {items.map((it, i) => {
          const d0 = i * slot + gap / 2, d1 = (i + 1) * slot - gap / 2, mid = (d0 + d1) / 2, hue = dist(it.name)?.hue ?? '#888';
          const rc = r0 + (r1 - r0) * Math.sqrt(it.a), rm = r0 + (r1 - r0) * it.b, on = it.id === (hover ?? selected);
          const [ix, iy] = polar(rIcon, mid);
          return (
            <g key={it.id} className={'wedge' + (on ? ' on' : '')} onClick={() => onPick(it.id)} onMouseEnter={() => setHover(it.id)} onMouseLeave={() => setHover(null)} role="button" aria-label={`${it.name}: ${pctFine(it.a)} covered`}>
              <path d={wedge(r0, r1, d0, d1)} className="track" />
              {it.a > 0 && <path d={wedge(r0, Math.max(r0 + 2, rc), d0, d1)} style={{ fill: hue }} className="bar" />}
              {it.started && <path d={arc(rm, d0 + 0.4, d1 - 0.4)} className="memtick" />}
              <path d={arc(rArc, d0, d1)} style={{ stroke: hue }} className="dist" />
              <foreignObject x={ix - 8} y={iy - 8} width={16} height={16} className="wicon" style={{ color: hue }}><Icon name={it.icon} size={16} /></foreignObject>
            </g>
          );
        })}
        <g className="center" pointerEvents="none">
          {focus ? <>
            <text x={c} y={c - 16} textAnchor="middle" className="cn">{focus.name}</text>
            <text x={c} y={c + 8} textAnchor="middle" className="cv">{pctFine(focus.a)}</text>
            <text x={c} y={c + 24} textAnchor="middle" className="cs">covered{focus.started ? ` · ${pct(focus.b)} memory` : ''}</text>
          </> : <>
            <text x={c} y={c - 4} textAnchor="middle" className="cv">{total.toLocaleString('en-US')}</text>
            <text x={c} y={c + 14} textAnchor="middle" className="cs">cards known</text>
          </>}
        </g>
      </svg>
      <figcaption><span><i className="cov" />covered (√ scale)</span><span><i className="mem" />memory</span></figcaption>
    </figure>
  );
}

/** The last 26 weeks, a square per day, darker for more cards. */
function Calendar({ p }: { p: Progress }) {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const start = new Date(today); start.setDate(start.getDate() - 7 * 26 + 1);
  start.setDate(start.getDate() - start.getDay()); // begin on a Sunday so each column is a week
  const cells = [];
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = d.toLocaleDateString('en-CA'), v = p.days[key], n = v ? v.reviews + v.fresh : 0;
    cells.push({ key, n, lvl: n === 0 ? 0 : n < 10 ? 1 : n < 30 ? 2 : n < 60 ? 3 : 4 });
  }
  return <div className="me-cal" role="img" aria-label="Study days, last six months">{cells.map(c => <i key={c.key} className={'l' + c.lvl} title={`${c.key}: ${c.n} cards`} />)}</div>;
}
