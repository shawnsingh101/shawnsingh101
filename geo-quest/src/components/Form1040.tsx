// Form 1040 as a form you can read: every line in order, the example household's numbers flowing down it, and for the
// line you tap, what it is, where its number comes from and the arithmetic with the household's own numbers (like an
// equation's worked example). In a lesson as a ```form1040 block; a `[1040: 11a]` card shows the line with the lines
// it is made from, asking how to fill it in; the flip shows where the number comes from and the family's arithmetic. Lines and numbers from src/form1040.ts.
import { useState } from 'react';
import { FORM, HOUSEHOLD, TAX_YEAR, lineOf, usd, worked, type Line, type Part } from '../form1040';

const PARTS: Part[] = ['Income', 'Tax and credits', 'Payments', 'Refund or amount you owe'];
const amt = (l: Line) => (l.value ? usd(l.value) : '—');

function Row({ l, on, onPick, hideAmount }: { l: Line; on?: boolean; onPick?: () => void; hideAmount?: boolean }) {
  return (
    <button className={'f1040-row' + (on ? ' sel' : '') + (l.value ? '' : ' empty') + (l.name ? ' named' : '')} onClick={onPick} disabled={!onPick}>
      <span className="f1040-n">{l.n}</span>
      <span className="f1040-label">{l.label}{l.name && !hideAmount && <small className="f1040-name">{l.name}</small>}</span>
      <span className="f1040-amt">{hideAmount ? <span className="blank">?</span> : amt(l)}</span>
    </button>
  );
}

function Explain({ l }: { l: Line }) {
  const w = worked(l);
  return (
    <aside className="f1040-card">
      <p className="crumbs">Line {l.n} · {l.part}</p>
      {l.name && <h3>{l.name.charAt(0).toUpperCase() + l.name.slice(1)}</h3>}
      {l.fill && <p><b>How to fill it in:</b> {l.fill}.</p>}
      <p>{l.about}.</p>
      {l.from && <p className="muted small">From: {l.from}.</p>}
      {w ? <p className="f1040-worked"><b>Here</b> {w}</p> : l.value ? <p className="f1040-worked"><b>Here</b> {usd(l.value)}</p> : <p className="muted small">Empty for this household.</p>}
    </aside>
  );
}

/** The whole form, tap a line. */
export function Form1040View() {
  const [sel, setSel] = useState('11a');
  const [all, setAll] = useState(false);
  const l = lineOf(sel)!;
  return (
    <section className="f1040">
      <header>
        <h3>Form 1040 ({TAX_YEAR}), line by line</h3>
        <p className="muted small">{HOUSEHOLD.name}: {HOUSEHOLD.who}. Tap a line to see what it is and how this household gets its number.</p>
        <label className="small f1040-toggle"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Show the empty lines too</label>
      </header>
      <div className="f1040-body">
        <div className="f1040-form">
          {PARTS.map(p => (
            <div key={p} className="f1040-part">
              <h4>{p}</h4>
              {FORM.filter(x => x.part === p && (all || x.value || x.name || x.how)).map(x => <Row key={x.n} l={x} on={x.n === sel} onPick={() => setSel(x.n)} />)}
            </div>
          ))}
        </div>
        <Explain l={l} />
      </div>
      <p className="muted small">Lines and wording from the IRS’s 2025 Form 1040; line 16 from the IRS Tax Table. An example, not tax advice.</p>
    </section>
  );
}

/** A `[1040: n]` card: the line as printed on the form, with the lines it is made from and their numbers; the line's
 *  own amount waits for the flip, which shows how to fill it in (the card's answer) and the family's arithmetic. */
export function Form1040Card({ line, revealed }: { line: string; revealed: boolean }) {
  const l = lineOf(line);
  if (!l) return null;
  const inputs = (l.how?.match(/\d+[a-z]?/g) ?? []).map(n => lineOf(n)).filter((x): x is Line => !!x && x.n !== l.n);
  const shown = inputs.length > 5 ? inputs.filter(x => x.value) : inputs;
  return (
    <div className="f1040 f1040-mini">
      <div className="f1040-form">
        {shown.map(x => <Row key={x.n} l={x} />)}
        <Row l={l} on hideAmount={!revealed} />
      </div>
      {revealed && <Explain l={l} />}
    </div>
  );
}
