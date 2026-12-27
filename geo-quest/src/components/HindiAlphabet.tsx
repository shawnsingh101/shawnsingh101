// The Hindi alphabet as a chart to explore, like the periodic table: letters laid out by how they are said, and one card
// that follows the pointer (tap or click keeps it). Full screen, opened from the Languages page.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LETTER_GROUPS, type Letter, type LetterGroup } from '../hindiAlphabet';
import { Say, speakNative, useVoice } from './Native';
import { Icon } from './Icons';

const ALL = LETTER_GROUPS.flatMap(g => g.letters.map(l => ({ l, g })));
const CONSONANTS = new Set(['k', 'ch', 'tt', 't', 'p', 'y', 's', 'dot', 'conj', 'irr']);
// The five rows of five share their columns, so the columns are named once, above the first.
const COLUMNS = ['plain', 'with a puff', 'voiced', 'voiced + puff', 'nasal'];
const MARKS: [string, string][] = [['', 'a'], ['ा', 'aa'], ['ि', 'i'], ['ी', 'ee'], ['ु', 'u'], ['ू', 'oo'], ['े', 'e'], ['ै', 'ai'], ['ो', 'o'], ['ौ', 'au'], ['ं', 'an']];

/** A mark can't stand alone: it is drawn on a dotted circle. */
const isMark = (g: LetterGroup, ch: string) => g.id === 'signs' || (g.id === 'marks' && ch !== '।');
const drawn = (g: LetterGroup, ch: string) => (isMark(g, ch) ? '\u25CC' + ch : ch);
/** What the voice says for an entry: the letter; a vowel sign on क; the other marks by their example word. */
const spoken = (g: LetterGroup, l: Letter) => (g.id === 'signs' ? 'क' + l.ch : g.id === 'marks' ? l.word[0] : l.ch);

function Example({ label, x }: { label: string; x: string[] }) {
  const [hi, ro, en] = x;
  return (
    <div className="hx-ex">
      <dt>{label}</dt>
      <dd><span className="hx-hi"><bdi lang="hi">{hi}</bdi><Say text={hi} code="hi" /></span><i>{ro}</i><span>{en}</span></dd>
    </div>
  );
}

/** One letter's card. */
function Detail({ at, go }: { at: number; go: (ch: string) => void }) {
  const { l, g } = ALL[at];
  const other = l.confuse ? ALL.find(x => x.l.ch === l.confuse) : undefined;
  const stem = l.ro.replace(/a$/, '');
  return (
    <div className="hx-detail">
      <div className="hx-head">
        <button type="button" className="hx-glyph" data-sfx="none" lang="hi" aria-label={`Hear ${l.name}`} title="Hear it" onClick={() => speakNative(spoken(g, l), 'hi')}>
          {drawn(g, l.ch)}<Icon name="sound" size={16} />
        </button>
        <div>
          <p className="hx-ro">{l.ro}</p>
          <p className="muted">{l.name} · {g.name.toLowerCase()}{l.share && ` · ${l.share}% of joined letters`}</p>
          <p>{l.say}</p>
        </div>
      </div>
      {l.note && <p className="hx-note"><Icon name="info" size={15} /> {l.note}</p>}
      {other && <p className="hx-confuse">Easy to confuse with <button type="button" className="chip" lang="hi" onClick={() => go(other.l.ch)}>{drawn(other.g, other.l.ch)} <small>{other.l.ro}</small></button></p>}
      <dl><Example label="Word" x={l.word} /><Example label="Sentence" x={l.sentence} /></dl>
      {CONSONANTS.has(g.id) && <>
        <p className="hx-label">With each vowel (tap to hear)</p>
        <div className="hx-bara">{MARKS.map(([m, v]) => (
          <button key={v} type="button" data-sfx="none" onClick={() => speakNative(l.ch + m, 'hi')}><span lang="hi">{l.ch + m}</span><small>{stem + v}</small></button>
        ))}</div>
      </>}
    </div>
  );
}

function Chart({ onClose }: { onClose: () => void }) {
  const [pick, setPick] = useState(0), [over, setOver] = useState<number | null>(null);
  const voice = useVoice('hi');
  const shown = over ?? pick;
  const step = (d: number) => { setOver(null); setPick(p => (p + d + ALL.length) % ALL.length); };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', h);
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = was; };
  }, [onClose]);
  const choose = (i: number) => { setPick(i); setOver(null); speakNative(spoken(ALL[i].g, ALL[i].l), 'hi'); };
  let n = 0;
  return createPortal(
    <div className="hx-sheet" role="dialog" aria-modal="true" aria-label="Hindi alphabet">
      <header className="hx-bar">
        <b>Hindi alphabet</b>
        <span className="hx-nav">
          <button type="button" className="btn small ghost" onClick={() => step(-1)} aria-label="Previous letter">‹ Prev</button>
          <button type="button" className="btn small ghost" onClick={() => step(1)} aria-label="Next letter">Next ›</button>
          <button type="button" className="btn ghost icon-btn" onClick={onClose} aria-label="Close the alphabet"><Icon name="x" /></button>
        </span>
      </header>
      <aside className="hx-side" aria-live="polite">
        {voice === false && <p className="hx-note">This device has no Hindi voice, so the letters can’t be read aloud here.</p>}
        <Detail key={shown} at={shown} go={ch => choose(ALL.findIndex(x => x.l.ch === ch))} />
      </aside>
      <div className="hx-chart" onPointerLeave={e => { if (e.pointerType === 'mouse') setOver(null); }}>
        <p className="muted hx-intro">Hover over a letter to read about it; tap or click to hear it and keep its card up. Vowels come first, then consonants, row by row from the throat to the lips.</p>
        {LETTER_GROUPS.map(g => (
          <section key={g.id}>
            <h3>{g.name}</h3>
            <p className="muted">{g.about}</p>
            {g.id === 'k' && <div className="hx-grid hx-cols" aria-hidden="true">{COLUMNS.map(c => <span key={c}>{c}</span>)}</div>}
            <div className="hx-grid">{g.letters.map(l => {
              const i = n++;
              return (
                <button key={l.ch} type="button" data-sfx="none" className={'hx-cell hx-' + g.id + (shown === i ? ' on' : '')} aria-pressed={pick === i} aria-label={`${l.name}, ${l.ro}`}
                  onPointerEnter={e => { if (e.pointerType === 'mouse') setOver(i); }} onFocus={() => setOver(i)} onClick={() => choose(i)}>
                  <b lang="hi">{drawn(g, l.ch)}</b><small>{l.ro}</small>
                </button>
              );
            })}</div>
          </section>
        ))}
        <p className="muted small">The sample words and sentences were written for this chart and have not been checked by a Hindi speaker.</p>
      </div>
    </div>, document.body);
}

export function HindiAlphabetPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="hx-mini" aria-hidden="true" lang="hi">अ</span>
        <span><b>Hindi alphabet</b><small>Start here: every letter and mark, with sounds and examples.</small></span>
      </button>
      {open && <Chart onClose={() => setOpen(false)} />}
    </div>
  );
}
