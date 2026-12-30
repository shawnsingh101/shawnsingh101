// Verb practice: hear a question, answer it aloud, then check it against a sample answer and the verb’s reference guide.
// A question is learned once you have said you got it on three different days (Progress.verbs keeps those dates).
// Extra practice asks anything, any time, and changes nothing. The pairs teach the professional word for an everyday
// verb once you have got the everyday one.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FOUNDATION, VERBS, type Job, type Question, type Verb } from '../hindiVerbs';
import { PAIRS } from '../hindiPairs';
import { today, update, useProgress, type Progress } from '../srs';
import { useStudyTime } from '../studyTime';
import { speakNative, useVoice } from './Native';
import { Icon } from './Icons';

const DAYS = 3;
const key = (v: Verb, j: Job, i: number) => `${v.id}:${j.id}:${i}`;
const rights = (p: Progress, k: string) => p.verbs?.[k] ?? [];
const jobCount = (p: Progress, v: Verb, j: Job) => j.questions.filter((_, i) => rights(p, key(v, j, i)).length >= DAYS).length;
const practiced = (v: Verb) => v.jobs.filter(j => j.questions.length); // the rest of a verb's jobs are reference only
const jobsLearned = (p: Progress, v: Verb) => practiced(v).filter(j => jobCount(p, v, j) === j.questions.length).length;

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
      {j.questions[0] && <p className="vb-ex"><bdi lang="hi">{j.questions[0].a}</bdi> <span className="muted">{j.questions[0].aEn}</span></p>}
      {j.tip && <p className="small">{j.tip}</p>}
    </details>)}
  </div>;
}

/** One thing to practice: hear it, answer aloud, check. `k` is where its good days are kept. */
interface Item { k: string; label: string; prompt: string; ask: Question['q']; askRoman: string; askEn: string; a: string; aRoman: string; aEn: string; words: Question['words']; guide?: { verb: Verb; job: string } }

const shuffle = <T,>(a: T[]) => a.map(x => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map(x => x[1]);

function verbItems(verbs: Verb[], job?: Job): Item[] {
  return verbs.flatMap(verb => (job ? [job] : practiced(verb)).flatMap(j => j.questions.map((x, i) => ({
    k: key(verb, j, i), label: `${verb.hi}: ${j.name}`, prompt: 'Listen, then answer aloud in Hindi.',
    ask: x.q, askRoman: x.qRoman, askEn: x.qEn, a: x.a, aRoman: x.aRoman, aEn: x.aEn, words: x.words, guide: { verb, job: j.id },
  }))));
}

/** Both steps of every pair: the everyday sentence first; the professional one once the everyday one has been got. */
function pairItems(p: Progress, extra: boolean): Item[] {
  return PAIRS.flatMap(x => {
    const words: Question['words'] = [[x.casual, x.casualRoman, `everyday: ${x.meaning}`], [x.formal, x.formalRoman, 'professional']];
    const k = `pair:${x.formal}:${x.meaning}`;
    const everyday: Item = { k: k + ':everyday', label: `Everyday: ${x.meaning}`, prompt: 'Listen, then say what it means in English.', ask: x.say, askRoman: x.sayRoman, askEn: x.english, a: x.say, aRoman: x.sayRoman, aEn: x.english, words };
    const up: Item = { k: k + ':professional', label: 'Say it professionally', prompt: 'Listen, then say the same thing the professional way.', ask: x.say, askRoman: x.sayRoman, askEn: x.english, a: x.formalSay, aRoman: x.formalSayRoman, aEn: x.english, words };
    return extra || rights(p, everyday.k).length ? [everyday, up] : [everyday];
  });
}

/** Those not learned and not yet right today, the most practiced first so started things get finished. */
const due = (p: Progress, items: Item[]) => items.filter(x => rights(p, x.k).length < DAYS && !rights(p, x.k).includes(today()))
  .sort((a, b) => rights(p, b.k).length - rights(p, a.k).length).slice(0, 10);

function Round({ all, extra, more, done }: { all: Item[]; extra: boolean; more: () => void; done: () => void }) {
  const p = useProgress();
  const [items, setItems] = useState(() => (extra ? shuffle(all).slice(0, 10) : due(p, all)));
  const [shown, setShown] = useState(false);
  const voice = useVoice('hi');
  const t = items[0];
  useEffect(() => { if (t) play(t.ask); }, [t]);
  if (!t) return <>
    <p>{extra ? 'End of this extra round.' : 'Today’s practice here is done. Each one needs three good days to count as learned.'}</p>
    <button type="button" className="btn primary" onClick={more}>Keep practicing (does not change your progress)</button>
    <button type="button" className="btn" onClick={done}>Back</button>
  </>;
  const next = (list: Item[]) => { setItems(list); setShown(false); };
  const mark = (ok: boolean) => {
    if (ok) update(x => { const v = (x.verbs ??= {}); v[t.k] = [...new Set([...(v[t.k] ?? []), today()])]; });
    else update(x => { delete x.verbs?.[t.k]; }); // a miss starts that question's three days again
    next(ok ? items.slice(1) : [...items.slice(1), t]); // a miss comes back at the end of the round
  };
  return <>
    <p className="muted small">{extra ? 'Extra practice. ' : ''}{items.length} left. {t.prompt}</p>
    <button type="button" className="btn primary" data-sfx="none" onClick={() => play(t.ask)}><Icon name="sound" size={16} /> Play</button>
    {voice === false && <p className="muted small">This device has no Hindi voice, so the text is shown.</p>}
    {(shown || voice === false) && <p className="sp-line"><bdi lang="hi" className="sp-hi">{t.ask}</bdi>{shown && <><i>{t.askRoman}</i><span className="muted">{t.askEn}</span></>}</p>}
    {!shown ? <button type="button" className="btn" onClick={() => setShown(true)}>Show the answer</button> : <>
      {t.a !== t.ask && <div className="sp-line"><small className="muted">One way to answer ({t.label})</small>
        <bdi lang="hi" className="sp-hi">{t.a}</bdi><i>{t.aRoman}</i><span className="muted">{t.aEn}</span><Say text={t.a} /></div>}
      <table className="vc-table vb-table"><tbody>{t.words.map(([w, r, m]) => <tr key={w}><td><bdi lang="hi">{w}</bdi> <i>{r}</i></td><td>{m}</td></tr>)}</tbody></table>
      {extra ? <button type="button" className="btn primary" onClick={() => next(items.slice(1))}>Next</button> : <div className="vb-grade">
        <button type="button" className="grade g1" onClick={() => mark(false)}><b>Not yet</b></button>
        <button type="button" className="grade g3" onClick={() => mark(true)}><b>Got it</b></button>
      </div>}
      {t.guide && <Guide verb={t.guide.verb} open={t.guide.job} />}
    </>}
  </>;
}

type Where = Verb | 'pairs' | null;
interface RoundSpec { job?: Job; extra: boolean; across?: boolean; n: number }

function Sheet({ onClose }: { onClose: () => void }) {
  const p = useProgress();
  const [where, setWhere] = useState<Where>(null);
  const [round, setRound] = useState<RoundSpec | null>(null);
  useStudyTime(round ? 'listen' : null);
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; window.speechSynthesis?.cancel(); };
  }, []);
  const back = () => { window.speechSynthesis?.cancel(); if (round) setRound(null); else setWhere(null); };
  const start = (spec: Omit<RoundSpec, 'n'>) => setRound({ ...spec, n: (round?.n ?? 0) + 1 });
  const verb = where && where !== 'pairs' ? where : null;
  const items = !round ? [] : where === 'pairs' ? pairItems(p, round.extra) : round.across ? verbItems(VERBS) : verbItems([verb!], round.job);
  const pairsDone = PAIRS.filter(x => rights(p, `pair:${x.formal}:${x.meaning}:professional`).length >= DAYS).length;
  return createPortal(
    <div className="sp-sheet" role="dialog" aria-modal="true" aria-label="Hindi verbs">
      <header className="hx-bar">
        {where || round ? <button type="button" className="btn small ghost" onClick={back}>‹ Back</button> : <b>Hindi verbs</b>}
        <button type="button" className="btn ghost icon-btn" onClick={onClose} aria-label="Close verb practice"><Icon name="x" /></button>
      </header>
      <div className="sp-body">
        {!where && !round && <>
          <button type="button" className="pt-launch" onClick={() => setWhere('pairs')}>
            <span className="node-icon"><Icon name="people" /></span>
            <span><b>Everyday and professional</b><small>Like शुरू करना and आरंभ करना. {pairsDone} of {PAIRS.length} pairs learned</small></span>
          </button>
          <button type="button" className="btn" onClick={() => start({ extra: true, across: true })}>Extra practice across all verbs</button>
          <p className="muted">The verbs to learn first, in order. Each is practiced by the jobs its forms do.</p>
          {FOUNDATION.map(([hi, roman, meaning], n) => {
            const v = VERBS.find(x => x.hi === hi)!;
            return <button key={hi} type="button" className="pt-launch" onClick={() => setWhere(v)}>
              <span className="vb-num">{n + 1}</span>
              <span><b><bdi lang="hi">{hi}</bdi> {roman}</b><small>{meaning}. {jobsLearned(p, v)} of {practiced(v).length} jobs learned</small></span>
            </button>;
          })}
        </>}
        {verb && !round && <>
          <h2><bdi lang="hi">{verb.hi}</bdi> {verb.roman}</h2>
          <p className="muted">{verb.about}</p>
          <button type="button" className="btn primary" onClick={() => start({ extra: false })}>Practice ({jobsLearned(p, verb)} of {practiced(verb).length} jobs learned)</button>
          <button type="button" className="btn" onClick={() => start({ extra: true })}>Extra practice</button>
          {practiced(verb).map(j => <button key={j.id} type="button" className="vb-job" onClick={() => start({ job: j, extra: !due(p, verbItems([verb], j)).length })}><span>{j.name}</span><small>{jobCount(p, verb, j)}/{j.questions.length}</small></button>)}
          <Guide verb={verb} />
        </>}
        {where === 'pairs' && !round && <>
          <h2>Everyday and professional</h2>
          <p className="muted">First understand the everyday verb. Once you have got it, you are asked to say the same thing professionally.</p>
          <button type="button" className="btn primary" onClick={() => start({ extra: false })}>Practice ({pairsDone} of {PAIRS.length} pairs learned)</button>
          <button type="button" className="btn" onClick={() => start({ extra: true })}>Extra practice</button>
          <table className="vc-table vb-table"><thead><tr><th>Everyday</th><th>Professional</th></tr></thead>
            <tbody>{PAIRS.map(x => <tr key={x.formal + x.meaning}><td><bdi lang="hi">{x.casual}</bdi> <i>{x.casualRoman}</i><br /><span className="muted">{x.meaning}</span></td><td><bdi lang="hi">{x.formal}</bdi> <i>{x.formalRoman}</i></td></tr>)}</tbody></table>
        </>}
        {round && <Round key={round.n} all={items} extra={round.extra} more={() => start({ ...round, extra: true })} done={() => setRound(null)} />}
      </div>
    </div>, document.body);
}

export function HindiVerbsPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pt-panel">
      <button type="button" className="pt-launch" data-sfx="open" onClick={() => setOpen(true)}>
        <span className="hx-mini" aria-hidden="true"><Icon name="sound" size={24} /></span>
        <span><b>Hindi verbs</b><small>24 first verbs by ear, and the professional words that go with everyday ones.</small></span>
      </button>
      {open && <Sheet onClose={() => setOpen(false)} />}
    </div>
  );
}
