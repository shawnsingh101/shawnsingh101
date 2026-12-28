// How many vocabulary words each language has, and how many are learned. “Learned” is the app’s usual “known”
// (the card has reached spaced review), for every card of the word, so both directions count.
import { useMemo, useState } from 'react';
import { vocabulary } from '../vocab';
import { level, useProgress, type Progress } from '../srs';
import { Icon } from './Icons';

function count(p: Progress, words: ReturnType<typeof vocabulary>) {
  let learned = 0, started = 0;
  for (const w of words) {
    const levels = w.ids.map(id => level(p, id));
    if (levels.every(l => l >= 2)) learned++;
    else if (levels.some(l => l > 0)) started++;
  }
  return { total: words.length, learned, started };
}
const n = (x: number) => x.toLocaleString('en-US');

export function VocabCountPanel() {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const languages = useMemo(() => ['Hindi', 'Russian'].map(name => ({ name, words: vocabulary(name) })), []);
  return (
    <div className="pt-panel">
      {languages.map(({ name, words }) => {
        const all = count(p, words);
        return <div key={name} className="vc">
          <b>{name} words</b>
          <div className="vc-nums"><span><b>{n(all.learned)}</b> learned</span><span><b>{n(all.started)}</b> in progress</span><span><b>{n(all.total)}</b> in the app</span></div>
          <span className="mini-bar"><i style={{ width: `${(all.learned / Math.max(1, all.total)) * 100}%` }} /></span>
        </div>;
      })}
      <button type="button" className="btn small" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="chart" size={14} /> {open ? 'Hide sections' : 'By section'}</button>
      {open && languages.map(({ name, words }) => <table key={name} className="vc-table">
        <thead><tr><th>{name}</th><th>Learned</th><th>In progress</th><th>Total</th></tr></thead>
        <tbody>{[...new Set(words.map(w => w.section))].map(s => {
          const c = count(p, words.filter(w => w.section === s));
          return <tr key={s}><td>{s}</td><td>{n(c.learned)}</td><td>{n(c.started)}</td><td>{n(c.total)}</td></tr>;
        })}</tbody>
      </table>)}
      <p className="muted small">A word is learned once you know it in both directions.</p>
    </div>
  );
}
