// Hindi speaking test practice: listening immersion, conversation, a prepared work statement, an interview you lead, and a random topic.
// Recording is optional and stays on the device; attempts (self-ratings and notes, no audio) travel in backups.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CONVERSATIONS, STATEMENTS, INTERVIEWS, RANDOM_TOPICS, type Line } from '../hindiSpeaking';
import { speakNative, useVoice } from './Native';
import { QUESTIONS } from '../hindiImmersion';
import { DECKS } from '../notes';
import { audioIds, deleteAudio, loadAudio, saveAudio } from '../speakingStore';
import { update, useProgress, type Attempt } from '../srs';
import { Icon, type IconName } from './Icons';

type Part = 'immersion' | 'conversation' | 'statement' | 'interview' | 'random' | 'history';
const PARTS: [Part, string, string, IconName][] = [
  ['immersion', 'Listening immersion', 'Hear Hindi with your words in it. Understand it, answer it, then check.', 'sound'],
  ['conversation', 'Conversation', 'Nine questions, from daily life to current events. Listen and answer aloud.', 'people'],
  ['statement', 'Work statement', 'Pick a topic, prepare for 5 minutes, speak for 3 to 5, then take questions.', 'mic'],
  ['interview', 'Interview', 'You ask in Hindi, listen, and report the answer in English.', 'search'],
  ['random', 'Random topic', '60 seconds to think, 2 minutes to speak.', 'flame'],
  ['history', 'Past attempts', 'Your ratings, notes and recordings.', 'chart'],
];
const SCORES = ['Comprehension', 'Organization', 'Grammar', 'Vocabulary', 'Fluency'];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A Hindi line that is heard first: the text stays hidden until asked for. With no Hindi voice, it is shown at once. */
function Heard({ line, auto = true }: { line: Line; auto?: boolean }) {
  const voice = useVoice('hi');
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (auto) speakNative(line[0], 'hi'); }, [line, auto]);
  return (
    <div className="sp-heard">
      <button type="button" className="btn primary" data-sfx="none" onClick={() => speakNative(line[0], 'hi')}><Icon name="sound" size={16} /> Play</button>
      {voice === false && <p className="muted small">This device has no Hindi voice, so the text is shown instead.</p>}
      {seen || voice === false
        ? <p><bdi lang="hi" className="sp-hi">{line[0]}</bdi><span className="muted">{line[1]}</span></p>
        : <button type="button" className="btn ghost" onClick={() => setSeen(true)}>Show the text</button>}
    </div>
  );
}

/** Counts down from `seconds`, then calls `onEnd` once. */
function Countdown({ seconds, label, onEnd, skip }: { seconds: number; label: string; onEnd: () => void; skip: string }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd); end.current = onEnd;
  useEffect(() => {
    const stop = Date.now() + seconds * 1000;
    const t = setInterval(() => { const s = Math.max(0, Math.ceil((stop - Date.now()) / 1000)); setLeft(s); if (!s) { clearInterval(t); end.current(); } }, 250);
    return () => clearInterval(t);
  }, [seconds]);
  return (
    <div className="sp-clock" role="timer">
      <small>{label}</small><b>{clock(left)}</b>
      <span className="mini-bar"><i style={{ width: `${(left / seconds) * 100}%` }} /></span>
      <button type="button" className="btn" onClick={() => end.current()}>{skip}</button>
    </div>
  );
}

/** Optional recording: one take per visit. `onTake` gets the recording (or null once deleted). */
function Recorder({ onTake }: { onTake: (b: Blob | null) => void }) {
  const [on, setOn] = useState(false), [url, setUrl] = useState<string | null>(null), [error, setError] = useState('');
  const rec = useRef<MediaRecorder | null>(null), gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; rec.current?.stream.getTracks().forEach(t => t.stop()); }; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const start = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (gone.current) return stream.getTracks().forEach(t => t.stop());
      const r = new MediaRecorder(stream), chunks: Blob[] = [];
      r.ondataavailable = e => chunks.push(e.data);
      r.onstop = () => { stream.getTracks().forEach(t => t.stop()); const b = new Blob(chunks, { type: r.mimeType }); setUrl(URL.createObjectURL(b)); onTake(b); };
      r.start(); rec.current = r; setOn(true);
    } catch { setError('The microphone could not be used. Allow it for this site, or carry on without recording.'); }
  };
  return (
    <div className="sp-rec">
      {on ? <button type="button" className="btn sp-on" onClick={() => { rec.current?.stop(); setOn(false); }}>Stop recording</button>
        : !url && <button type="button" className="btn" onClick={start}><Icon name="mic" size={16} /> Record (stays on this device)</button>}
      {url && <><audio controls src={url} /><button type="button" className="btn ghost small" onClick={() => { setUrl(null); onTake(null); }}>Delete recording</button></>}
      {error && <p className="miss small" role="status">{error}</p>}
    </div>
  );
}

/** The self-rating at the end of a part. */
function Rate({ part, title, take, done }: { part: Attempt['part']; title: string; take: Blob | null; done: () => void }) {
  const [scores, setScores] = useState<number[]>(SCORES.map(() => 0)), [notes, setNotes] = useState(''), [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const id = `a${Date.now()}`;
    if (take) await saveAudio(id, take).catch(() => alert('The recording could not be saved on this device. Your ratings and notes are kept.'));
    update(p => { p.speaking = [...(p.speaking ?? []), { id, date: new Date().toISOString(), part, title, scores, notes: notes.trim() }]; });
    done();
  };
  return (
    <section className="sp-rate">
      <h3>Rate yourself</h3>
      <p className="muted small">These are your own ratings, not ILR scores. 1 is weak, 5 is strong.</p>
      {SCORES.map((name, i) => (
        <div key={name} className="sp-score" role="radiogroup" aria-label={name}><span>{name}</span>
          {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" role="radio" aria-checked={scores[i] === n} className={'chip' + (scores[i] === n ? ' on' : '')} onClick={() => setScores(s => s.map((x, j) => (j === i ? n : x)))}>{n}</button>)}
        </div>
      ))}
      <label>Notes<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Words you were missing, what to do next time" /></label>
      <button type="button" className="btn primary" disabled={busy} onClick={save}>Save attempt</button>
    </section>
  );
}

function Pick({ items, go }: { items: string[]; go: (i: number) => void }) {
  return <div className="sp-pick">{items.map((t, i) => <button key={t} type="button" className="btn" onClick={() => go(i)}>{t}</button>)}</div>;
}

/** Questions one at a time. */
function Questions({ list, done }: { list: Line[]; done: () => void }) {
  const [i, setI] = useState(0);
  return (
    <>
      <p className="muted small">Question {i + 1} of {list.length}. Answer aloud.</p>
      <Heard key={i} line={list[i]} />
      <button type="button" className="btn" onClick={() => (i + 1 < list.length ? setI(i + 1) : done())}>{i + 1 < list.length ? 'Next question' : 'Finish'}</button>
    </>
  );
}

/** One thing to hear: a question with a sample answer, or an example sentence. Either way it holds `word`. */
interface Item { word: string; meaning: string; line: Line; answer?: Line }
/** Every Hindi vocabulary word with its meaning, its example sentences and whether it has been studied. */
function vocabulary(studied: Set<string>) {
  const words = new Map<string, { meaning: string; examples: Line[]; seen: boolean }>();
  for (const d of DECKS) if (d.subject === 'Languages' && d.file.includes('/Hindi/')) for (const { id, card } of d.cards) {
    const word = card.native[0]?.name;
    if (!word || !card.pre.startsWith('In Hindi,')) continue;
    const examples = [...(card.note ?? '').matchAll(/Example:\s*(.*?)\s*\([^)]*\)\s*“(.*?)”(?=\s*Example:|\s*$)/g)].map(m => [m[1], m[2]] as Line);
    const was = words.get(word);
    words.set(word, { meaning: was?.meaning ?? card.answer, examples: was?.examples.length ? was.examples : examples, seen: !!was?.seen || studied.has(id) });
  }
  return words;
}
const shuffle = <T,>(a: T[]) => a.map(x => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map(x => x[1]);
/** Ten items, words you have studied first. */
function draw(kind: 'questions' | 'sentences', studied: Set<string>) {
  const words = vocabulary(studied);
  const pool: (Item & { seen: boolean })[] = kind === 'questions'
    ? QUESTIONS.flatMap(([word, q, qEn, a, aEn]) => { const w = words.get(word); return w ? [{ word, meaning: w.meaning, seen: w.seen, line: [q, qEn] as Line, answer: [a, aEn] as Line }] : []; })
    : [...words].flatMap(([word, w]) => w.examples.map(line => ({ word, meaning: w.meaning, seen: w.seen, line })));
  return [...shuffle(pool.filter(x => x.seen)), ...shuffle(pool.filter(x => !x.seen))].slice(0, 10) as (Item & { seen: boolean })[];
}

function Immersion() {
  const cards = useProgress().cards;
  const [items, setItems] = useState<ReturnType<typeof draw> | null>(null), [i, setI] = useState(0), [shown, setShown] = useState(false);
  const voice = useVoice('hi');
  const start = (kind: 'questions' | 'sentences') => { setItems(draw(kind, new Set(Object.keys(cards).map(k => k.split(':')[0])))); setI(0); setShown(false); };
  const t = items?.[i];
  useEffect(() => { if (t) speakNative(t.line[0], 'hi'); }, [t]);
  if (!items) return <>
    <p className="muted">Nothing tells you which word is being tested. Words you have studied come first.</p>
    <div className="sp-pick">
      <button type="button" className="btn" onClick={() => start('questions')}>Answer questions (unit 3 words)</button>
      <button type="button" className="btn" onClick={() => start('sentences')}>Understand sentences (all words)</button>
    </div>
  </>;
  if (!t) return <><p>Done: {items.length} heard.</p><button type="button" className="btn primary" onClick={() => setItems(null)}>Go again</button></>;
  return <>
    <p className="muted small">{i + 1} of {items.length}{t.seen ? '' : ' · uses a word you have not studied yet'}. {t.answer ? 'Answer aloud in Hindi.' : 'Say in your head what it means.'}</p>
    <button type="button" className="btn primary" data-sfx="none" onClick={() => speakNative(t.line[0], 'hi')}><Icon name="sound" size={16} /> Play</button>
    {voice === false && <p className="muted small">This device has no Hindi voice, so the text is shown instead.</p>}
    {(shown || voice === false) && <p className="sp-line"><bdi lang="hi" className="sp-hi">{t.line[0]}</bdi>{shown && <span className="muted">{t.line[1]}</span>}</p>}
    {!shown ? <button type="button" className="btn" onClick={() => setShown(true)}>Show the answer</button> : <>
      <p className="sp-word">Word: <bdi lang="hi">{t.word}</bdi> <span className="muted">{t.meaning}</span></p>
      {t.answer && <div className="sp-line"><small className="muted">One way to answer</small>
        <bdi lang="hi" className="sp-hi">{t.answer[0]}</bdi><span className="muted">{t.answer[1]}</span>
        <button type="button" className="btn small" data-sfx="none" onClick={() => speakNative(t.answer![0], 'hi')}><Icon name="sound" size={14} /> Hear it</button></div>}
      <button type="button" className="btn primary" onClick={() => { setI(i + 1); setShown(false); }}>Next</button>
    </>}
  </>;
}

function Conversation({ done }: { done: () => void }) {
  const [set, setSet] = useState<number | null>(null), [over, setOver] = useState(false), [take, setTake] = useState<Blob | null>(null);
  if (set === null) return <Pick items={CONVERSATIONS.map(c => c.name)} go={setSet} />;
  const c = CONVERSATIONS[set];
  return <>
    <Recorder onTake={setTake} />
    {over ? <Rate part="conversation" title={c.name} take={take} done={done} /> : <Questions list={c.questions} done={() => setOver(true)} />}
  </>;
}

function Statement({ done }: { done: () => void }) {
  const [topic, setTopic] = useState<number | null>(null), [stage, setStage] = useState<'prepare' | 'talk' | 'questions' | 'rate'>('prepare'), [take, setTake] = useState<Blob | null>(null);
  if (topic === null) return <Pick items={STATEMENTS.map(s => s.topic)} go={setTopic} />;
  const s = STATEMENTS[topic];
  return <>
    <h3>{s.topic}</h3>
    {stage !== 'rate' && <ul className="muted">{s.points.map(p => <li key={p}>{p}</li>)}</ul>}
    <Recorder onTake={setTake} />
    {stage === 'prepare' && <Countdown key="p" seconds={300} label="Prepare" skip="Start talking now" onEnd={() => setStage('talk')} />}
    {stage === 'talk' && <><p className="muted small">Speak for at least 3 minutes (until the clock passes 2:00) and no more than 5.</p><Countdown key="t" seconds={300} label="Speak" skip="I have finished" onEnd={() => setStage('questions')} /></>}
    {stage === 'questions' && <Questions list={s.followUps} done={() => setStage('rate')} />}
    {stage === 'rate' && <Rate part="statement" title={s.topic} take={take} done={done} />}
  </>;
}

function InterviewPart({ done }: { done: () => void }) {
  const [who, setWho] = useState<number | null>(null), [i, setI] = useState(0), [step, setStep] = useState<'ask' | 'listen' | 'check'>('ask'), [take, setTake] = useState<Blob | null>(null), [hint, setHint] = useState(false), [report, setReport] = useState('');
  if (who === null) return <Pick items={INTERVIEWS.map(x => x.who)} go={setWho} />;
  const v = INTERVIEWS[who];
  if (i >= v.turns.length) return <><Recorder onTake={setTake} /><Rate part="interview" title={v.who} take={take} done={done} /></>;
  const t = v.turns[i];
  return <>
    <h3>{v.who}</h3><p className="muted">{v.about}</p>
    <Recorder onTake={setTake} />
    <p className="muted small">Question {i + 1} of {v.turns.length}</p>
    <p className="sp-task">{t.ask}</p>
    {step === 'ask' && <>
      <p className="muted small">Say your question aloud in Hindi, then hear the answer.</p>
      {hint ? <Heard key={'q' + i} line={t.question} auto={false} /> : <button type="button" className="btn ghost" onClick={() => setHint(true)}>I need a model question</button>}
      <button type="button" className="btn primary" onClick={() => setStep('listen')}>I asked: play the answer</button>
    </>}
    {step !== 'ask' && <>
      <Heard key={'a' + i} line={t.answer} />
      <label>Report it in English (say it or type it)<textarea rows={3} value={report} onChange={e => setReport(e.target.value)} /></label>
    </>}
    {step === 'listen' && <button type="button" className="btn" onClick={() => setStep('check')}>Check the key points</button>}
    {step === 'check' && <>
      <ul className="sp-points">{t.points.map(p => <li key={p}>{p}</li>)}</ul>
      <button type="button" className="btn primary" onClick={() => { setI(i + 1); setStep('ask'); setHint(false); setReport(''); }}>{i + 1 < v.turns.length ? 'Next question' : 'Finish'}</button>
    </>}
  </>;
}

function RandomTopic({ done }: { done: () => void }) {
  const draw = (not?: string) => { let t = not; while (t === not) t = RANDOM_TOPICS[Math.floor(Math.random() * RANDOM_TOPICS.length)]; return t!; };
  const [topic, setTopic] = useState(() => draw()), [stage, setStage] = useState<'think' | 'speak' | 'rate'>('think'), [take, setTake] = useState<Blob | null>(null);
  return <>
    <h3>{topic}</h3>
    {stage === 'think' && <button type="button" className="btn ghost small" onClick={() => setTopic(draw(topic))}>Another topic</button>}
    <Recorder onTake={setTake} />
    {stage === 'think' && <Countdown key={topic} seconds={60} label="Think" skip="Start speaking now" onEnd={() => setStage('speak')} />}
    {stage === 'speak' && <Countdown key="s" seconds={120} label="Speak in Hindi" skip="I have finished" onEnd={() => setStage('rate')} />}
    {stage === 'rate' && <Rate part="random" title={topic} take={take} done={done} />}
  </>;
}

function Recording({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null), [gone, setGone] = useState(false);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (gone) return null;
  return url
    ? <div className="sp-rec"><audio controls src={url} /><button type="button" className="btn ghost small" onClick={() => { if (confirm('Delete this recording?')) deleteAudio(id).then(() => setGone(true)); }}>Delete recording</button></div>
    : <button type="button" className="btn small" onClick={() => loadAudio(id).then(b => b && setUrl(URL.createObjectURL(b)))}><Icon name="play" size={14} /> Play recording</button>;
}

function History() {
  const list = useProgress().speaking ?? [];
  const [audio, setAudio] = useState<Set<string>>(new Set());
  useEffect(() => { audioIds().then(k => setAudio(new Set(k.map(String)))).catch(() => { /* no database here */ }); }, []);
  if (!list.length) return <p className="muted">Nothing saved yet. Finish any part and save your ratings.</p>;
  return <>
    <p className="muted small">Your own ratings, not ILR scores. Backups keep the ratings and notes, not the recordings.</p>
    {[...list].reverse().map(a => (
      <article key={a.id} className="card sp-attempt">
        <b>{a.title}</b><small className="muted">{new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {PARTS.find(p => p[0] === a.part)?.[1]}</small>
        <p className="small">{SCORES.map((n, i) => `${n} ${a.scores[i] || '–'}`).join(' · ')}</p>
        {a.notes && <p className="small">{a.notes}</p>}
        {audio.has(a.id) && <Recording id={a.id} />}
        <button type="button" className="btn ghost small" onClick={() => { if (!confirm('Delete this attempt and its recording?')) return; deleteAudio(a.id).catch(() => {}); update(p => { p.speaking = (p.speaking ?? []).filter(x => x.id !== a.id); }); }}>Delete attempt</button>
      </article>
    ))}
  </>;
}

function Practice({ onClose }: { onClose: () => void }) {
  const [part, setPart] = useState<Part | null>(null);
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; window.speechSynthesis?.cancel(); };
  }, []);
  const home = () => { window.speechSynthesis?.cancel(); setPart(null); };
  return createPortal(
    <div className="sp-sheet" role="dialog" aria-modal="true" aria-label="Hindi speaking test">
      <header className="hx-bar">
        {part ? <button type="button" className="btn small ghost" onClick={home}>‹ All parts</button> : <b>Hindi speaking test</b>}
        <button type="button" className="btn ghost icon-btn" onClick={onClose} aria-label="Close the speaking test"><Icon name="x" /></button>
      </header>
      <div className="sp-body">
        {!part && PARTS.map(([id, name, about, icon]) => (
          <button key={id} type="button" className="pt-launch" onClick={() => setPart(id)}><span className="node-icon"><Icon name={icon} /></span><span><b>{name}</b><small>{about}</small></span></button>
        ))}
        {part && <h2>{PARTS.find(p => p[0] === part)![1]}</h2>}
        {part === 'immersion' && <Immersion />}
        {part === 'conversation' && <Conversation done={() => setPart('history')} />}
        {part === 'statement' && <Statement done={() => setPart('history')} />}
        {part === 'interview' && <InterviewPart done={() => setPart('history')} />}
        {part === 'random' && <RandomTopic done={() => setPart('history')} />}
        {part === 'history' && <History />}
      </div>
    </div>, document.body);
}

export function HindiSpeakingPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="hx-mini" aria-hidden="true"><Icon name="mic" size={24} /></span>
        <span><b>Hindi speaking test</b><small>Practice aloud: conversation, work statement, interview, random topic.</small></span>
      </button>
      {open && <Practice onClose={() => setOpen(false)} />}
    </div>
  );
}
