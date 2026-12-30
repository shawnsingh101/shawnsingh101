// Numbers practice: the 100 words in tens, a run from any number to any other, random numbers, listening, and years and
// dates. The device's Hindi voice says them, so there are no recordings.
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BIG, MAX, sayDate, sayNumber, sayYear, type Said } from '../hindiNumbers';
import { useStudyTime } from '../studyTime';
import { speakNative, useVoice } from './Native';
import { Icon } from './Icons';

const play = (text: string) => speakNative(text, 'hi');
const rand = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
/** Western digits written as Devanagari ones. */
const deva = (s: string) => s.replace(/\d/g, d => '०१२३४५६७८९'[+d]);
/** The number as English writes it, then as Hindi does: Devanagari digits, grouped by लाख and करोड़. */
const digits = (n: number) => `${n.toLocaleString('en-US')} · ${deva(n.toLocaleString('en-IN'))}`;

interface Card { shown: string; said: Said }
const card = (n: number): Card => ({ shown: digits(n), said: sayNumber(n) });

type Mode =
  | { kind: 'run'; from: number; to: number }
  | { kind: 'random'; title: string; make: () => Card }
  | { kind: 'listen'; max: number };

const RANGES: [string, number, number][] = [['1 to 10', 1, 10], ...Array.from({ length: 9 }, (_, i): [string, number, number] => [`${i * 10 + 11} to ${i * 10 + 20}`, i * 10 + 11, i * 10 + 20])];
const SIZES: [string, number][] = [['up to 100', 100], ['up to 1,000', 1000], ['up to 10,000', 10000], ['up to 100,000', 1e5], ['up to 10 million', 1e7], ['up to 1 trillion', 1e12]];
/** Random at every length, not nearly always the longest: first pick how many digits. */
const anySize = (max: number) => { const d = rand(1, String(max - 1).length); return rand(d === 1 ? 0 : 10 ** (d - 1), Math.min(max, 10 ** d - 1)); };

function Answer({ said }: { said: Said }) {
  return <div className="sp-line"><bdi lang="hi" className="sp-hi">{said.hi}</bdi><i>{said.roman}</i>
    <button type="button" className="btn small" data-sfx="none" onClick={() => play(said.hi)}><Icon name="sound" size={14} /> Hear it</button></div>;
}

/** Space, Enter or 3 goes on; 1 marks a miss. */
function useKeys(next: () => void, miss?: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.repeat || (e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === '3') { e.preventDefault(); next(); }
      else if (e.key === '1' && miss) { e.preventDefault(); miss(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [next, miss]);
}

/** Count from one number to another, one press each: the number comes with its words and sound. A miss goes back to
 *  the start of that ten. */
function Run({ from, to }: { from: number; to: number }) {
  const [s, setS] = useState({ n: from, back: false, turn: 0 }); // turn: say it again even if the number is the same
  const said = s.n <= to ? sayNumber(s.n) : null;
  const next = useCallback(() => setS(x => ({ n: x.n > to ? from : x.n + 1, back: false, turn: x.turn + 1 })), [from, to]);
  const miss = useCallback(() => setS(x => ({ n: Math.max(Math.min(from, 1), Math.floor(Math.min(x.n, to) / 10) * 10), back: true, turn: x.turn + 1 })), [from, to]);
  useKeys(next, miss);
  useEffect(() => { if (said) play(said.hi); }, [s.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!said) return <><p>You reached {digits(to)}.</p><button type="button" className="btn primary" onClick={next}>Go again</button></>;
  return <>
    <p className="muted small">{digits(from)} to {digits(to)}.{s.back ? ' Back to the start of that ten.' : ''}</p>
    <button type="button" className="nb-card" data-sfx="none" onClick={next}>
      <b>{digits(s.n)}</b>
      <bdi lang="hi" className="sp-hi">{said.hi}</bdi><i>{said.roman}</i>
      <small className="muted">Tap for the next number</small>
    </button>
    <div className="vb-grade">
      <button type="button" className="grade g1" data-sfx="none" onClick={miss}><b>Missed</b><small>press 1</small></button>
      <button type="button" className="grade g3" data-sfx="none" onClick={next}><b>Next</b><small>space or 3</small></button>
    </div>
  </>;
}

function Random({ make }: { make: () => Card }) {
  const [c, setC] = useState(make), [shown, setShown] = useState(false);
  const next = useCallback(() => {
    if (shown) { setC(make()); setShown(false); } else { setShown(true); play(c.said.hi); }
  }, [shown, c, make]);
  useKeys(next);
  return <>
    <p className="muted small">Say it aloud, then check.</p>
    <div className="nb-card"><b>{c.shown}</b></div>
    {shown && <Answer said={c.said} />}
    <button type="button" className="btn primary" data-sfx="none" onClick={next}>{shown ? 'Next' : 'Show the answer'}</button>
  </>;
}

/** Hear a number and type it. */
function Listen({ max }: { max: number }) {
  const [n, setN] = useState(() => anySize(max)), [typed, setTyped] = useState(''), [checked, setChecked] = useState(false);
  const said = sayNumber(n), voice = useVoice('hi');
  useEffect(() => { play(sayNumber(n).hi); }, [n]);
  if (voice === false) return <p>This device has no Hindi voice, so listening practice is not available here.</p>;
  const right = Number(typed.replace(/[,\s]/g, '').replace(/[०-९]/g, d => String('०१२३४५६७८९'.indexOf(d)))) === n;
  return <form className="nb-listen" onSubmit={e => { e.preventDefault(); if (checked) { let m = anySize(max); if (m === n) m = (m + 1) % max; setN(m); setTyped(''); setChecked(false); } else if (typed) setChecked(true); }}>
    <button type="button" className="btn primary" data-sfx="none" onClick={() => play(said.hi)}><Icon name="sound" size={16} /> Play</button>
    <label>Type the number you heard<input inputMode="numeric" value={typed} readOnly={checked} onChange={e => setTyped(e.target.value)} /></label>
    {checked && <><p><b>{right ? 'Right.' : 'Not quite.'}</b> It was {digits(n)}.</p><Answer said={said} /></>}
    <button type="submit" className="btn">{checked ? 'Next' : 'Check'}</button>
  </form>;
}

const randomYear = (): Card => { const y = Math.random() < .5 ? rand(1900, 1999) : rand(2000, 2035); return { shown: `${y} · ${deva(String(y))}`, said: sayYear(y) }; };
const randomDate = (): Card => { const d = sayDate(rand(1, 28), rand(0, 11), Math.random() < .5 ? rand(1900, 1999) : rand(2000, 2035)); const [day, , year] = d.shown.split(' '); return { shown: `${d.shown} · ${deva(day)} ${d.hi.split(' ')[1]} ${deva(year)}`, said: d }; };

function Menu({ start }: { start: (m: Mode) => void }) {
  const [range, setRange] = useState<[string, number, number] | null>(null);
  const [from, setFrom] = useState('1'), [to, setTo] = useState('100'), [any, setAny] = useState('');
  const valid = (s: string) => /^\d+$/.test(s) && Number(s) <= MAX;
  const n = any.replace(/[,\s]/g, '');
  return <>
    <h3>1 to 100</h3>
    <p className="muted small">Each of these is its own word, so learn them ten at a time.</p>
    <div className="nb-grid">{RANGES.map(r => <button key={r[0]} type="button" className={'btn small' + (range === r ? ' primary' : '')} onClick={() => setRange(range === r ? null : r)}>{r[0]}</button>)}</div>
    {range && <>
      <table className="vc-table vb-table"><tbody>{Array.from({ length: range[2] - range[1] + 1 }, (_, i) => range[1] + i).map(x => { const s = sayNumber(x); return <tr key={x}><td>{x}<br /><span className="muted">{deva(String(x))}</span></td><td><bdi lang="hi">{s.hi}</bdi> <i>{s.roman}</i></td><td><button type="button" className="btn small ghost icon-btn" data-sfx="none" aria-label={`Hear ${x}`} onClick={() => play(s.hi)}><Icon name="sound" size={14} /></button></td></tr>; })}</tbody></table>
      <div className="vb-grade">
        <button type="button" className="btn" onClick={() => start({ kind: 'run', from: range[1], to: range[2] })}>In order</button>
        <button type="button" className="btn primary" onClick={() => start({ kind: 'random', title: range[0], make: () => card(rand(range[1], range[2])) })}>Shuffled</button>
      </div>
    </>}

    <h3>Run from any number to any other</h3>
    <form className="vc-add" onSubmit={e => { e.preventDefault(); if (valid(from) && valid(to) && Number(from) <= Number(to)) start({ kind: 'run', from: Number(from), to: Number(to) }); }}>
      <label>From <input inputMode="numeric" value={from} onChange={e => setFrom(e.target.value)} /></label>
      <label>to <input inputMode="numeric" value={to} onChange={e => setTo(e.target.value)} /></label>
      <button type="submit" className="btn small primary">Start</button>
    </form>

    <h3>Random number</h3>
    <div className="nb-grid">{SIZES.map(([label, max]) => <button key={label} type="button" className="btn small" onClick={() => start({ kind: 'random', title: `Random ${label}`, make: () => card(anySize(max)) })}>{label}</button>)}</div>

    <h3>Hear it and type it</h3>
    <div className="nb-grid">{SIZES.slice(0, 5).map(([label, max]) => <button key={label} type="button" className="btn small" onClick={() => start({ kind: 'listen', max })}>{label}</button>)}</div>

    <h3>Years and dates</h3>
    <p className="muted small">1945 is said in hundreds (nineteen hundred forty-five); 2026 is two thousand twenty-six.</p>
    <div className="nb-grid">
      <button type="button" className="btn small" onClick={() => start({ kind: 'random', title: 'Years', make: randomYear })}>Random years</button>
      <button type="button" className="btn small" onClick={() => start({ kind: 'random', title: 'Dates', make: randomDate })}>Random dates</button>
    </div>

    <h3>Say any number</h3>
    <label>Type a number<input inputMode="numeric" value={any} onChange={e => setAny(e.target.value)} /></label>
    {valid(n) && <><p>{digits(Number(n))}</p><Answer said={sayNumber(Number(n))} />
      {Number(n) >= 1100 && Number(n) <= 1999 && <><p className="muted small">As a year:</p><Answer said={sayYear(Number(n))} /></>}</>}

    <h3>100 to a trillion</h3>
    <p className="muted small">Hindi counts in लाख (100,000) and करोड़ (10 million), not millions and billions.</p>
    <table className="vc-table vb-table"><tbody>{BIG.map(([x, english]) => { const s = sayNumber(x); return <tr key={x}><td>{x.toLocaleString('en-US')}<br /><bdi lang="hi">{deva(x.toLocaleString('en-IN'))}</bdi><br /><span className="muted">{english}</span></td><td><bdi lang="hi">{s.hi}</bdi> <i>{s.roman}</i></td><td><button type="button" className="btn small ghost icon-btn" data-sfx="none" aria-label={`Hear ${english}`} onClick={() => play(s.hi)}><Icon name="sound" size={14} /></button></td></tr>; })}</tbody></table>
  </>;
}

const titleOf = (m: Mode) => m.kind === 'run' ? 'Run' : m.kind === 'listen' ? 'Hear it and type it' : m.title;

function Sheet({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  useStudyTime(mode ? (mode.kind === 'listen' ? 'listen' : 'cards') : null);
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; window.speechSynthesis?.cancel(); };
  }, []);
  return createPortal(
    <div className="sp-sheet" role="dialog" aria-modal="true" aria-label="Hindi numbers">
      <header className="hx-bar">
        {mode ? <button type="button" className="btn small ghost" onClick={() => setMode(null)}>‹ Back</button> : <b>Hindi numbers</b>}
        <button type="button" className="btn ghost icon-btn" onClick={onClose} aria-label="Close numbers"><Icon name="x" /></button>
      </header>
      <div className="sp-body">
        {!mode && <Menu start={setMode} />}
        {mode && <h2>{titleOf(mode)}</h2>}
        {mode?.kind === 'run' && <Run from={mode.from} to={mode.to} />}
        {mode?.kind === 'random' && <Random make={mode.make} />}
        {mode?.kind === 'listen' && <Listen max={mode.max} />}
      </div>
    </div>, document.body);
}

export function HindiNumbersPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="hx-mini" aria-hidden="true">१२३</span>
        <span><b>Hindi numbers</b><small>1 to 100, runs, random numbers, listening, years and dates, up to a trillion.</small></span>
      </button>
      {open && <Sheet onClose={() => setOpen(false)} />}
    </div>
  );
}
