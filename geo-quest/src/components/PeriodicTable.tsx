// The periodic table, two ways: a question you answer by selecting elements (tap, or drag across them), and a chart to
// explore. Both open full screen; on a phone held upright the whole screen is turned sideways so all 18 columns fit.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ELEMENTS, BY_SYMBOL, FAMILY_NAME, factsOf, tableScore, type Element, type Family, type TableQ } from '../elements';
import { Rich } from './Code';
import { Icon } from './Icons';
import { recallGrade, RECALL_LABEL, type RecallGrade } from './Recall';
import { sounds } from '../sound';
import { useProgress } from '../srs';
import { commonsUrl } from '../data';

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

interface GridProps { cls: (e: Element) => string; press?: (e: Element, on?: boolean) => void; pressed?: (e: Element) => boolean; look?: (e: Element | null) => void }

/** One element's card: picture, names, a few facts and its article. */
function ElementInfo({ e }: { e: Element }) {
  const f = factsOf(e), [broken, setBroken] = useState('');
  return (
    <div className="pt-info">
      {f.image && broken !== f.image && <a className="pt-pic" href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.image)} target="_blank" rel="noreferrer" title="Picture: Wikimedia Commons (credit and license)">
        <img src={commonsUrl(f.image, 330)} alt={e.name} onError={() => setBroken(f.image!)} /></a>}
      <div className="pt-about">
        <p className="pt-name"><b>{e.name}</b> <span>{e.symbol} · {e.z}</span>{f.symbolFrom && <span><i lang="la">{f.symbolFrom[0]}</i> ({f.symbolFrom[1]})</span>}<a href={f.wiki} target="_blank" rel="noreferrer">Wikipedia ↗</a></p>
        <p className="muted pt-family">{FAMILY_NAME[e.family]} · period {e.period}{e.group ? `, group ${e.group}` : ''}</p>
        <p><span className="muted">Name:</span> {f.origin}. <span className="muted">Found in:</span> {f.use}.</p>
        <dl>{f.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
    </div>
  );
}

/** The card above the table, in the same style as every other card. */
function TopCard({ meta, onClose, children }: { meta: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    // The card sits in a space of fixed height: it grows and shrinks inside it, and the table below never moves.
    <div className="pt-slot">
      <article className="card pt-top">
        <div className="card-meta">{meta}</div>
        <button type="button" className="pt-x" aria-label="Close the table" onClick={onClose}><Icon name="x" size={16} /></button>
        {children}
      </article>
    </div>
  );
}

function Grid({ cls, press, pressed, look }: GridProps) {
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
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onPointerLeave={ev => { if (ev.pointerType === 'mouse') look?.(null); }}>
      {Array.from({ length: 18 }, (_, i) => <span key={'g' + i} className="pt-num" title={`Group ${i + 1}`} style={{ gridColumn: i + 2, gridRow: 1 }}>{i + 1}</span>)}
      {Array.from({ length: 7 }, (_, i) => <span key={'p' + i} className="pt-num" title={`Period ${i + 1}`} style={{ gridColumn: 1, gridRow: i + 2 }}>{i + 1}</span>)}
      {ELEMENTS.map(e => (
          <button key={e.symbol} type="button" data-el={e.symbol} data-sfx="none" className={'pt-cell ' + cls(e)} style={{ gridColumn: e.col + 1, gridRow: e.row + 1 }}
            aria-pressed={pressed ? pressed(e) : undefined} aria-label={e.name}
            // Pointer presses are handled above; this is the keyboard (Enter or space on a focused cell).
            onClick={ev => { if (ev.detail === 0) press?.(e, !pressed?.(e)); }}
            onPointerEnter={ev => { if (ev.pointerType === 'mouse') look?.(e); }} onFocus={() => look?.(e)}>
            <small>{e.z}</small><b>{e.symbol}</b>
          </button>
      ))}
      <span className="pt-gap" style={{ gridColumn: 4, gridRow: 7 }}>57–71</span>
      <span className="pt-gap" style={{ gridColumn: 4, gridRow: 8 }}>89–103</span>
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
  // Once answered, the table is a reference: hover to look, tap or click to keep an element's card up.
  const [kept, setKept] = useState<Element | null>(null), [over, setOver] = useState<Element | null>(null);
  const shown = over ?? kept ?? BY_SYMBOL.get(q.answer[0])!;
  const score = tableScore(q, picked), grade = recallGrade(score.net, score.total);
  const press = (e: Element, on?: boolean) => {
    if (soundOn && picked.has(e.symbol) !== on) (on ? sounds.select : sounds.unselect)();
    setPicked(was => {
      const next = new Set(one ? [] : was);
      if (on) next.add(e.symbol); else next.delete(e.symbol);
      return next;
    });
  };
  const keep = (e: Element) => { if (soundOn) sounds.select(); setKept(e); };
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
      {done && <ElementInfo e={shown} />}
      <button type="button" className={'btn' + (done ? ' small ghost' : ' primary')} onClick={() => setOpen(true)}><Icon name="layers" size={16} /> {done ? 'See it on the table' : 'Open the periodic table'}</button>
      {open && (
        <Sheet label="Periodic table question" onClose={() => setOpen(false)}>
          <TopCard meta={<><span>Periodic table</span><span aria-live="polite">{done ? null : one ? 'Tap one element' : `${picked.size} selected`}</span></>} onClose={() => setOpen(false)}>
            <p className="cloze front"><Rich before={prompt} /></p>
            {done ? <>
              <p className="pt-result" aria-live="polite">{result}<span className="muted"> · {names}</span></p>
              <ElementInfo e={shown} />
              <div className="pt-actions"><small className="muted">Hover or tap any element to read about it</small>
                {!auto && answered && <button type="button" className="btn small primary" onClick={onNext}>Next</button>}</div>
            </> : !auto && <div className="pt-actions">
              <small className="muted">{one ? '' : 'Tap, or drag across several'}</small>
              {!one && <button type="button" className="btn small ghost" disabled={!picked.size} onClick={() => setPicked(new Set())}>Clear</button>}
              <button type="button" className="btn small primary" disabled={!picked.size} onClick={submit}>Submit</button>
            </div>}
          </TopCard>
          <Grid cls={e => cls(e) + (done && shown === e ? ' picked-ring' : '')} press={done ? keep : auto ? undefined : press} pressed={done ? undefined : e => picked.has(e.symbol)} look={done ? setOver : undefined} />
          {<p className="pt-key" style={done && answered ? undefined : { visibility: 'hidden' }}><span className="right">Right</span><span className="wrong">Wrong</span><span className="missed">Missed</span></p>}
        </Sheet>
      )}
    </div>
  );
}

/** The chart to explore, on the Science page: colored by family, tap an element to read about it. */
export function PeriodicPanel({ count, onQuiz }: { count: number; onQuiz: () => void }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<Element | null>(null), [over, setOver] = useState<Element | null>(null);
  const shown = over ?? pick;
  const soundOn = useProgress().settings.sound;
  const choose = (e: Element) => { if (soundOn) sounds.select(); setPick(e); };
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
          <TopCard meta={<span>Periodic table</span>} onClose={() => setOpen(false)}>
            {shown ? <ElementInfo e={shown} /> : <p className="muted">Hover or tap an element to read about it, or pick a family below.</p>}
            {count > 0 && <div className="pt-actions"><span /><button type="button" className="btn small primary" onClick={() => { setOpen(false); onQuiz(); }}>Quiz me</button></div>}
          </TopCard>
          <Grid cls={e => `fam-${e.family}${only && only !== e.family ? ' faded' : ''}${shown === e ? ' picked-ring' : ''}`} press={choose} look={setOver} />
          <p className="pt-key">{(Object.keys(FAMILY_NAME) as Family[]).map(f => <button key={f} type="button" className={'fam-' + f + (only === f ? ' on' : '')} aria-pressed={only === f} onClick={() => setOnly(only === f ? null : f)}>{FAMILY_NAME[f]}</button>)}</p>
        </Sheet>
      )}
    </div>
  );
}
