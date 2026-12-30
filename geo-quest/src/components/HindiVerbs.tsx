// Verb practice: hear a question, answer it aloud, then check it against a sample answer and the verb’s reference guide.
// A question is learned once you have said you got it on three different days (Progress.verbs keeps those dates).
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FOUNDATION, VERBS, type Job, type Verb } from '../hindiVerbs';
import { today, update, useProgress, type Progress } from '../srs';
import { useStudyTime } from '../studyTime';
import { speakNative, useVoice } from './Native';
import { Icon } from './Icons';

const DAYS = 3;
const key = (v: Verb, j: Job, i: number) => `${v.id}:${j.id}:${i}`;
const rights = (p: Progress, k: string) => p.verbs?.[k] ?? [];
const jobCount = (p: Progress, v: Verb, j: Job) => j.questions.filter((_, i) => rights(p, key(v, j, i)).length >= DAYS).length;
const jobsLearned = (p: Progress, v: Verb) => v.jobs.filter(j => jobCount(p, v, j) === j.questions.length).length;

const play = (text: string) => speakNative(text, 'hi');
const Say = ({ text }: { text: string }) => <button type="button" className="btn small" data-sfx="none" onClick={() => play(text)}><Icon name="sound" size={14} /> Hear it</button>;

/** The whole verb on one page: every job with its forms and one example. The job just practiced starts open. */
function Guide({ verb, open }: { verb: Verb; open?: string }) {
  return <div className="vb-guide">
    <b>{verb.hi} <i>{verb.roman}</i>: {verb.meaning}</b>
    {verb.jobs.map(j => <details key={j.id} open={j.id === open}>
      <summary>{j.name}</summary>
      <p className="muted small">{j.use}</p>
      <table className="vc-table vb-table"><tbody>{j.forms.map(([who, form, roman]) => <tr key={who}><td>{who}</td><td><bdi lang="hi">{form}</bdi> <i>{roman}</i></td></tr>)}</tbody></table>
      <p className="vb-ex"><bdi lang="hi">{j.questions[0].a}</bdi> <span className="muted">{j.questions[0].aEn}</span></p>
      {j.tip && <p className="small">{j.tip}</p>}
    </details>)}
  </div>;
}

/** The questions to ask now: those not yet right today, the least practiced first. */
function queue(p: Progress, verb: Verb, job?: Job) {
  const all = (job ? [job] : verb.jobs).flatMap(j => j.questions.map((_, i) => ({ job: j, i, k: key(verb, j, i) })));
  const open = all.filter(x => rights(p, x.k).length < DAYS && !rights(p, x.k).includes(today()));
  return open.sort((a, b) => rights(p, a.k).length - rights(p, b.k).length).slice(0, 10);
}

function Round({ verb, job, done }: { verb: Verb; job?: Job; done: () => void }) {
  const p = useProgress();
  const [items, setItems] = useState(() => queue(p, verb, job));
  const [shown, setShown] = useState(false);
  const voice = useVoice('hi');
  const t = items[0], question = t?.job.questions[t.i];
  useEffect(() => { if (question) play(question.q); }, [question]);
  if (!t || !question) return <><p>Nothing more to practice here today. Come back tomorrow: each question needs three good days.</p><button type="button" className="btn primary" onClick={done}>Back</button></>;
  const mark = (ok: boolean) => {
    if (ok) update(x => { const v = (x.verbs ??= {}); v[t.k] = [...new Set([...(v[t.k] ?? []), today()])]; });
    else update(x => { delete x.verbs?.[t.k]; }); // a miss starts that question's three days again
    setItems(ok ? items.slice(1) : [...items.slice(1), t]); // a miss comes back at the end of the round
    setShown(false);
  };
  return <>
    <p className="muted small">{items.length} left. Listen, then answer aloud in Hindi.</p>
    <button type="button" className="btn primary" data-sfx="none" onClick={() => play(question.q)}><Icon name="sound" size={16} /> Play the question</button>
    {voice === false && <p className="muted small">This device has no Hindi voice, so the question is shown.</p>}
    {(shown || voice === false) && <p className="sp-line"><bdi lang="hi" className="sp-hi">{question.q}</bdi>{shown && <><i>{question.qRoman}</i><span className="muted">{question.qEn}</span></>}</p>}
    {!shown ? <button type="button" className="btn" onClick={() => setShown(true)}>Show the answer</button> : <>
      <div className="sp-line"><small className="muted">One way to answer ({t.job.name})</small>
        <bdi lang="hi" className="sp-hi">{question.a}</bdi><i>{question.aRoman}</i><span className="muted">{question.aEn}</span><Say text={question.a} /></div>
      <table className="vc-table vb-table"><tbody>{question.words.map(([w, r, m]) => <tr key={w}><td><bdi lang="hi">{w}</bdi> <i>{r}</i></td><td>{m}</td></tr>)}</tbody></table>
      <div className="vb-grade">
        <button type="button" className="btn" onClick={() => mark(false)}>Not yet</button>
        <button type="button" className="btn primary" onClick={() => mark(true)}>Got it</button>
      </div>
      <Guide verb={verb} open={t.job.id} />
    </>}
  </>;
}

function Sheet({ onClose }: { onClose: () => void }) {
  const p = useProgress();
  const [verb, setVerb] = useState<Verb | null>(null);
  const [round, setRound] = useState<{ job?: Job } | null>(null);
  useStudyTime(round ? 'listen' : null);
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; window.speechSynthesis?.cancel(); };
  }, []);
  const back = () => { window.speechSynthesis?.cancel(); if (round) setRound(null); else setVerb(null); };
  return createPortal(
    <div className="sp-sheet" role="dialog" aria-modal="true" aria-label="Hindi verbs">
      <header className="hx-bar">
        {verb ? <button type="button" className="btn small ghost" onClick={back}>‹ Back</button> : <b>Hindi verbs</b>}
        <button type="button" className="btn ghost icon-btn" onClick={onClose} aria-label="Close verb practice"><Icon name="x" /></button>
      </header>
      <div className="sp-body">
        {!verb && <>
          <p className="muted">The verbs to learn first, in order. Each is practiced by the jobs its forms do.</p>
          {FOUNDATION.map(([hi, roman, meaning], n) => {
            const v = VERBS.find(x => x.hi === hi);
            return <button key={hi} type="button" className="pt-launch" disabled={!v} onClick={() => setVerb(v!)}>
              <span className="vb-num">{n + 1}</span>
              <span><b><bdi lang="hi">{hi}</bdi> {roman}</b><small>{meaning}. {v ? `${jobsLearned(p, v)} of ${v.jobs.length} jobs learned` : 'Not written yet'}</small></span>
            </button>;
          })}
        </>}
        {verb && !round && <>
          <h2><bdi lang="hi">{verb.hi}</bdi> {verb.roman}</h2>
          <p className="muted">{verb.about}</p>
          <button type="button" className="btn primary" onClick={() => setRound({})}>Practice ({jobsLearned(p, verb)} of {verb.jobs.length} jobs learned)</button>
          {verb.jobs.map(j => <button key={j.id} type="button" className="vb-job" onClick={() => setRound({ job: j })}><span>{j.name}</span><small>{jobCount(p, verb, j)}/{j.questions.length}</small></button>)}
          <Guide verb={verb} />
        </>}
        {verb && round && <Round key={round.job?.id ?? 'all'} verb={verb} job={round.job} done={() => setRound(null)} />}
      </div>
    </div>, document.body);
}

export function HindiVerbsPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="hx-mini" aria-hidden="true"><Icon name="sound" size={24} /></span>
        <span><b>Hindi verbs</b><small>Hear a question, answer aloud, master one verb at a time. Starts with होना (to be).</small></span>
      </button>
      {open && <Sheet onClose={() => setOpen(false)} />}
    </div>
  );
}
