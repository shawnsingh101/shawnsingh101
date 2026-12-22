// The periodic table, two ways: a question you answer by selecting elements (tap, or drag across them), and a chart to
// explore. Both open full screen; on a phone held upright the whole screen is turned sideways so all 18 columns fit.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ELEMENTS, BY_SYMBOL, FAMILY_NAME, tableScore, type Element, type Family, type TableQ } from '../elements';
import { Rich } from './Code';
import { Icon } from './Icons';
import { recallGrade, RECALL_LABEL, type RecallGrade } from './Recall';
import { sounds } from '../sound';
import { useProgress } from '../srs';

function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', h);
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = was; };
  }, [onClose]);
  // Drawn on the page itself (no transformed parent), and clicks stop here so the study screen under it never sees them.
  return createPortal(<div className="pt-sheet" role="dialog" aria-modal="true" aria-label={label} onClick={e => e.stopPropagation()}><div className="pt-page">{children}</div></div>, document.body);
}

interface GridProps { cls: (e: Element) => string; blank?: (e: Element) => boolean; press?: (e: Element, on?: boolean) => void; pressed?: (e: Element) => boolean }

function Grid({ cls, blank, press, pressed }: GridProps) {
  // A drag selects (or, starting on a selected element, clears) everything it crosses.
  const drag = useRef<{ on: boolean; x: number; y: number; seen: Set<string> } | null>(null);
  const at = (x: number, y: number) => BY_SYMBOL.get(document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-el]')?.dataset.el ?? '');
  const visit = (e?: Element) => { const d = drag.current; if (e && d && !d.seen.has(e.symbol)) { d.seen.add(e.symbol); press!(e, d.on); } };
  return (
    <div className={'pt-grid' + (press ? ' pickable' : '')}
      onPointerDown={ev => {
        const e = at(ev.clientX, ev.clientY);
        if (!press || !e) return;
        drag.current = { on: !pressed?.(e), x: ev.clientX, y: ev.clientY, seen: new Set() };
        ev.currentTarget.setPointerCapture(ev.pointerId);
        visit(e);
      }}
      onPointerMove={ev => {
        const d = drag.current;
        if (!d) return;
        // Step along the path so a quick swipe doesn't jump over cells.
        const n = Math.max(1, Math.ceil(Math.hypot(ev.clientX - d.x, ev.clientY - d.y) / 8));
        for (let i = 1; i <= n; i++) visit(at(d.x + (ev.clientX - d.x) * i / n, d.y + (ev.clientY - d.y) * i / n));
        d.x = ev.clientX; d.y = ev.clientY;
      }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      {ELEMENTS.map(e => {
        const hide = blank?.(e);
        return (
          <button key={e.symbol} type="button" data-el={e.symbol} data-sfx="none" className={'pt-cell ' + cls(e)} style={{ gridColumn: e.col, gridRow: e.row }}
            aria-pressed={pressed ? pressed(e) : undefined} aria-label={hide ? `${e.group ? 'Group ' + e.group + ', period ' + e.period : 'Lower row ' + e.period + ', place ' + (e.col - 2)}` : e.name}
            // Pointer presses are handled above; this is the keyboard (Enter or space on a focused cell).
            onClick={ev => { if (ev.detail === 0) press?.(e, !pressed?.(e)); }}>
            {!hide && <><small>{e.z}</small><b>{e.symbol}</b></>}
          </button>
        );
      })}
      <span className="pt-gap" style={{ gridColumn: 3, gridRow: 6 }}>57–71</span>
      <span className="pt-gap" style={{ gridColumn: 3, gridRow: 7 }}>89–103</span>
    </div>
  );
}

/** A periodic table question inside a study or quiz session. */
export function TableCard({ q, prompt, done, auto, onDone, onNext }: { q: TableQ; prompt: string; done: boolean; auto?: boolean; onDone: (grade: RecallGrade) => void; onNext: () => void }) {
  const soundOn = useProgress().settings.sound;
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [open, setOpen] = useState(true);
  const [answered, setAnswered] = useState(false); // false with done = Autoplay showing the answer
  const one = q.answer.length === 1;
  const score = tableScore(q, picked), grade = recallGrade(score.net, score.total);
  const press = (e: Element, on?: boolean) => setPicked(was => {
    const next = new Set(one ? [] : was);
    if (on) next.add(e.symbol); else next.delete(e.symbol);
    return next;
  });
  const submit = () => {
    if (done || !picked.size) return;
    setAnswered(true);
    if (soundOn) (grade === recallGrade(1, 1) ? sounds.right : sounds.wrong)();
    onDone(grade);
  };
  const cls = (e: Element) => {
    const s = e.symbol, mine = picked.has(s);
    if (!done) return mine ? 'picked' : '';
    if (q.answer.includes(s)) return mine ? 'right' : answered ? 'missed' : 'right';
    if (q.also.includes(s)) return mine ? 'either' : 'faded';
    return mine ? 'wrong' : 'faded';
  };
  const names = q.answer.map(s => BY_SYMBOL.get(s)!.name).join(', ');
  const result = answered ? <><b>{RECALL_LABEL[grade]}</b> · {score.got} of {score.total}{score.wrong ? `, ${score.wrong} wrong` : ''}</> : <b>Answer</b>;
  return (
    <div className="pt-card" onClick={e => e.stopPropagation()}>
      <p className="cloze front"><Rich before={prompt} /></p>
      {done && <p className="recall-score">{result}<br /><span className="muted">{names}</span></p>}
      <button type="button" className={'btn' + (done ? ' small ghost' : ' primary')} onClick={() => setOpen(true)}><Icon name="layers" size={16} /> {done ? 'See it on the table' : 'Open the periodic table'}</button>
      {open && (
        <Sheet label="Periodic table question" onClose={() => setOpen(false)}>
          <header className="pt-head">
            <div className="pt-q">
              <b><Rich before={prompt} /></b>
              <small aria-live="polite">{done ? result : one ? 'Tap one element' : `Tap or drag to select · ${picked.size} selected`}</small>
              {done && <small className="pt-names">{names}</small>}
            </div>
            {!done && !auto && <>
              {!one && <button type="button" className="btn small ghost" disabled={!picked.size} onClick={() => setPicked(new Set())}>Clear</button>}
              <button type="button" className="btn small primary" disabled={!picked.size} onClick={submit}>Submit</button>
            </>}
            {done && !auto && answered && <button type="button" className="btn small primary" onClick={onNext}>Next</button>}
            <button type="button" className="pt-x" aria-label="Close the table" onClick={() => setOpen(false)}><Icon name="x" size={18} /></button>
          </header>
          <Grid cls={cls} blank={q.blank && !done ? () => true : undefined} press={done || auto ? undefined : press} pressed={e => picked.has(e.symbol)} />
          {done && answered && <p className="pt-key"><span className="right">Right</span><span className="wrong">Wrong</span><span className="missed">Missed</span></p>}
        </Sheet>
      )}
    </div>
  );
}

/** The chart to explore, on the Science page: colored by family, tap an element to read about it. */
export function PeriodicPanel({ count, onQuiz }: { count: number; onQuiz: () => void }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<Element | null>(null);
  const [only, setOnly] = useState<Family | null>(null);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="pt-mini" aria-hidden="true">{ELEMENTS.map(e => <i key={e.symbol} className={'fam-' + e.family} style={{ gridColumn: e.col, gridRow: e.row }} />)}</span>
        <span><b>Periodic table</b><small>All 118 elements. Explore it, or answer questions on it.</small></span>
      </button>
      {count > 0 && <button type="button" className="btn small" onClick={onQuiz}><Icon name="target" size={15} /> Quiz me on the table</button>}
      {open && (
        <Sheet label="Periodic table" onClose={() => setOpen(false)}>
          <header className="pt-head">
            <div className="pt-q">
              <b>{pick ? `${pick.name} (${pick.symbol})` : 'Periodic table'}</b>
              <small aria-live="polite">{pick ? <>Number {pick.z} · {FAMILY_NAME[pick.family]} · period {pick.period}{pick.group ? `, group ${pick.group}` : ''} · <a href={'https://en.wikipedia.org/wiki/' + (pick.symbol === 'Hg' ? 'Mercury_(element)' : pick.name)} target="_blank" rel="noreferrer">Wikipedia ↗</a></> : 'Tap an element, or a family below'}</small>
            </div>
            {count > 0 && <button type="button" className="btn small primary" onClick={() => { setOpen(false); onQuiz(); }}>Quiz me</button>}
            <button type="button" className="pt-x" aria-label="Close the table" onClick={() => setOpen(false)}><Icon name="x" size={18} /></button>
          </header>
          <Grid cls={e => `fam-${e.family}${only && only !== e.family ? ' faded' : ''}${pick === e ? ' picked-ring' : ''}`} press={e => setPick(e)} />
          <p className="pt-key">{(Object.keys(FAMILY_NAME) as Family[]).map(f => <button key={f} type="button" className={'fam-' + f + (only === f ? ' on' : '')} aria-pressed={only === f} onClick={() => setOnly(only === f ? null : f)}>{FAMILY_NAME[f]}</button>)}</p>
        </Sheet>
      )}
    </div>
  );
}
