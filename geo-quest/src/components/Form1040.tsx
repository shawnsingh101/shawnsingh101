// Form 1040 as a form you can read: every line in order, an example household's numbers flowing down it, and for the
// line you tap, what it is, how to fill it in, where its number comes from and the arithmetic with the household's own
// numbers (like an equation's worked example). A household with a business or a rental has its schedules too
// (Schedule C, SE, E, 1, 2, Form 8995), one tab each, in the order they're filled in. In a lesson as a ```form1040
// block (its body can pick the starting household, form and line: "brooks C 31"); a `[1040: 11a]` or `[1040: C 31]`
// card shows the line with the lines it is made from, asking how to fill it in. Lines and numbers from src/form1040.ts.
import { useState } from 'react';
import { FORM_NAMES, FORM_TITLES, HOUSEHOLDS, TAX_YEAR, cardLine, formsUsed, inputsOf, lineOf, RETURNS, usd, worked, type FormId, type Line } from '../form1040';

const amt = (l: Line) => (l.value ? usd(l.value) : '—');
const short = (f: FormId) => (f === '1040' ? '1040' : f === 'F8995' ? '8995' : f === 'S1' ? 'Sch 1' : f === 'S2' ? 'Sch 2' : 'Sch ' + f);

function Row({ l, on, onPick, hideAmount, other }: { l: Line; on?: boolean; onPick?: () => void; hideAmount?: boolean; other?: boolean }) {
  return (
    <button className={'f1040-row' + (on ? ' sel' : '') + (l.value ? '' : ' empty') + (l.name ? ' named' : '')} onClick={onPick} disabled={!onPick}>
      <span className="f1040-n">{other ? <><small>{short(l.form)}</small> {l.n}</> : l.n}</span>
      <span className="f1040-label">{l.label}{l.name && !hideAmount && <small className="f1040-name">{l.name}</small>}</span>
      <span className="f1040-amt">{hideAmount ? <span className="blank">?</span> : amt(l)}</span>
    </button>
  );
}

function Explain({ l, ret }: { l: Line; ret: Line[] }) {
  const w = worked(l, ret);
  return (
    <aside className="f1040-card">
      <p className="crumbs">{FORM_NAMES[l.form]} · line {l.n} · {l.part}</p>
      {l.name && <h3>{l.name.charAt(0).toUpperCase() + l.name.slice(1)}</h3>}
      {l.fill && <p><b>How to fill it in:</b> {l.fill}.</p>}
      <p>{l.about}.</p>
      {l.from && <p className="muted small">From: {l.from}.</p>}
      {w ? <p className="f1040-worked"><b>Here</b> {w}</p> : l.value ? <p className="f1040-worked"><b>Here</b> {usd(l.value)}</p> : <p className="muted small">Empty for this household.</p>}
    </aside>
  );
}

/** The whole return, tap a line. `start` is "brooks C 31": household, form, line (each optional). */
export function Form1040View({ start = '' }: { start?: string }) {
  const words = start.trim().split(/\s+/).filter(Boolean);
  const h0 = HOUSEHOLDS.find(h => words.includes(h.id)) ?? HOUSEHOLDS[0];
  const f0 = (['C', 'SE', 'E', 'S1', 'S2', 'F8995'] as FormId[]).find(f => words.includes(f) || (f === 'F8995' && words.includes('8995'))) ?? '1040';
  const n0 = words.find(w => /^\d+[a-z]?$/.test(w) && w !== '8995');
  const [hid, setHid] = useState(h0.id);
  const [form, setForm] = useState<FormId>(f0);
  const [sel, setSel] = useState<Record<string, string>>(n0 ? { [f0]: n0 } : {});
  const [all, setAll] = useState(false);
  const h = HOUSEHOLDS.find(x => x.id === hid)!, ret = RETURNS[hid], forms = formsUsed(ret);
  const f = forms.includes(form) ? form : '1040';
  const lines = ret.filter(x => x.form === f);
  const first = lines.find(x => x.name && x.value) ?? lines.find(x => x.value) ?? lines[0];
  const l = lineOf(sel[f] ?? (f === '1040' ? '11a' : first.n), ret, f) ?? first;
  const parts = [...new Set(lines.map(x => x.part))];
  return (
    <section className="f1040">
      <header>
        <h3>Form 1040 ({TAX_YEAR}), line by line</h3>
        <div className="seg f1040-who" role="group" aria-label="Household">
          {HOUSEHOLDS.map(x => <button key={x.id} className={x.id === hid ? 'on' : ''} onClick={() => setHid(x.id)}>{x.name.split(' ').pop()}</button>)}
        </div>
        <p className="muted small">{h.name}: {h.who}. Tap a line to see what it is and how this household gets its number.</p>
        {forms.length > 1 && (
          <div className="f1040-tabs" role="tablist" aria-label="Form">
            {forms.map(x => <button key={x} role="tab" aria-selected={x === f} className={x === f ? 'on' : ''} onClick={() => setForm(x)}>{FORM_NAMES[x]}</button>)}
          </div>
        )}
        {f !== '1040' && <p className="small f1040-title"><b>{FORM_NAMES[f]}</b> · {FORM_TITLES[f]}</p>}
        <label className="small f1040-toggle"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Show the empty lines too</label>
      </header>
      <div className="f1040-body">
        <div className="f1040-form">
          {parts.map(p => (
            <div key={p} className="f1040-part">
              <h4>{p}</h4>
              {lines.filter(x => x.part === p && (all || x.value || x.name || (x.how && f === '1040'))).map(x => <Row key={x.n} l={x} on={x.n === l.n} onPick={() => setSel({ ...sel, [f]: x.n })} />)}
            </div>
          ))}
        </div>
        <Explain l={l} ret={ret} />
      </div>
      <p className="muted small">Lines and wording from the IRS’s 2025 Form 1040 and its schedules; line 16 from the IRS Tax Table. An example, not tax advice.</p>
    </section>
  );
}

/** A `[1040: n]` card: the line as printed on the form, with the lines it is made from and their numbers; the line's
 *  own amount waits for the flip, which shows how to fill it in (the card's answer) and the family's arithmetic. */
export function Form1040Card({ line, revealed }: { line: string; revealed: boolean }) {
  const c = cardLine(line);
  if (!c) return null;
  const { line: l, ret, household } = c;
  const inputs = inputsOf(l, ret);
  const shown = inputs.length > 5 ? inputs.filter(x => x.value) : inputs;
  return (
    <div className="f1040 f1040-mini">
      <p className="muted small">{FORM_NAMES[l.form]} · {household.name}’s return</p>
      <div className="f1040-form">
        {shown.map(x => <Row key={x.form + x.n} l={x} other={x.form !== l.form} />)}
        <Row l={l} on hideAmount={!revealed} />
      </div>
      {revealed && <Explain l={l} ret={ret} />}
    </div>
  );
}
