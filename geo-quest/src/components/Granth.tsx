// The map of the Guru Granth Sahib: its 1430 angs as one strip, each section drawn to its length (the four banis before
// the raags, the 31 raags in the Granth's order, the sections after them), and the sections as tiles to tap. In a
// lesson, a ```granth block (optionally `highlight: Sukhmani Sahib`); on a `[granth: …]` card, the strip alone, the
// place lit once the card is flipped. Data: src/sggs.ts (from data/sggs.json).
import { useState } from 'react';
import { ANGS, BANIS, PART_NAME, SECTIONS, lookup, partRange, type Part, type Section } from '../sggs';

const PART_COLOR: Record<Part, string> = { before: '#c49a1d', raag: '#3d6fd6', after: '#1f8f62' };
const RAAG_SHADES = ['#3d6fd6', '#2a8fb8', '#5a5fd0', '#2f7fd6'];
const color = (s: Section, i: number) => (s.part === 'raag' ? RAAG_SHADES[i % RAAG_SHADES.length] : PART_COLOR[s.part]);
const pct = (a: number) => `${((a - 1) / ANGS) * 100}%`;
const angs = (f: number, t: number) => (f === t ? `ang ${f}` : `angs ${f}–${t}`);

function Strip({ lit, onPick, picked }: { lit?: { from: number; to: number } | null; onPick?: (s: Section) => void; picked?: Section | null }) {
  return (
    <div className="granth-strip-wrap">
      <div className="granth-strip" role="img" aria-label={`The ${ANGS} angs of the Guru Granth Sahib`}>
        {SECTIONS.map((s, i) => (
          <button key={s.key} className={'gs-seg' + (picked?.key === s.key ? ' sel' : '')} tabIndex={onPick ? 0 : -1} title={`${s.part === 'raag' ? 'Raag ' : ''}${s.name} · ${angs(s.from, s.to)}`}
            style={{ left: pct(s.from), width: `max(2px, ${((s.to - s.from + 1) / ANGS) * 100}%)`, background: color(s, i) }} onClick={() => onPick?.(s)} />
        ))}
        {lit && <span className="gs-lit" style={{ left: pct(lit.from), width: `max(6px, ${((lit.to - lit.from + 1) / ANGS) * 100}%)` }} />}
      </div>
      <div className="granth-parts">
        {(['before', 'raag', 'after'] as Part[]).map(p => { const r = partRange(p); return <span key={p} className={'gp-' + p}><b>{PART_NAME[p]}</b> {r.from}–{r.to}</span>; })}
      </div>
    </div>
  );
}

/** A lesson's map: the strip, then every section as a tile. */
export function GranthMap({ highlight }: { highlight?: string }) {
  const lit = highlight ? lookup(highlight) : null;
  const [sel, setSel] = useState<Section | null>(lit ? SECTIONS.find(s => s.from <= lit.from && s.to >= lit.to) ?? null : null);
  const banis = sel ? BANIS.filter(b => b.section === sel.key) : [];
  return (
    <section className="granth" onClick={e => e.stopPropagation()}>
      <p className="muted small">The {ANGS} angs (pages) of the Guru Granth Sahib, each section drawn to its length. Tap one.</p>
      <Strip lit={lit ?? (sel ? sel : null)} onPick={setSel} picked={sel} />
      {sel && <div className="granth-pick">
        <b>{sel.part === 'raag' ? `Raag ${sel.name}` : sel.name}</b> <span lang="pa">{sel.gurmukhi}</span>
        <span className="muted"> · {angs(sel.from, sel.to)} · {sel.lines.toLocaleString()} lines{sel.part === 'raag' ? ` · raag ${SECTIONS.filter(s => s.part === 'raag').indexOf(sel) + 1} of 31` : ''}</span>
        {banis.length > 0 && <span className="granth-banis">Well-known banis here: {banis.map(b => `${b.name} (${angs(b.from, b.to)})`).join(' · ')}</span>}
      </div>}
      {(['before', 'raag', 'after'] as Part[]).map(p => (
        <div key={p} className="granth-tiles">
          <h4>{PART_NAME[p]}</h4>
          <div>{SECTIONS.filter(s => s.part === p).map(s => (
            <button key={s.key} className={'gt' + (sel?.key === s.key ? ' sel' : '')} style={{ ['--c' as string]: color(s, SECTIONS.indexOf(s)) }} onClick={() => setSel(s)}>
              <b>{s.name}</b><small>{s.from === s.to ? s.from : `${s.from}–${s.to}`}</small>
            </button>
          ))}</div>
        </div>
      ))}
    </section>
  );
}

/** A `[granth: Sukhmani Sahib]` card: the strip, the place lit and named once flipped. */
export function GranthCard({ name, revealed }: { name: string; revealed: boolean }) {
  const lit = lookup(name);
  return <div className="granth granth-card"><Strip lit={revealed ? lit : null} />{revealed && lit && <p className="granth-pick"><b>{lit.name}</b> <span className="muted">· {lit.where}</span></p>}</div>;
}
