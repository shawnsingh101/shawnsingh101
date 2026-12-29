// Hindi against its goal: hours of practice and words learned by a date, what to do today and this week,
// and how far ahead or behind an even pace from the first day.
import { useMemo, useState } from 'react';
import { State, createEmptyCard, type Grade } from 'ts-fsrs';
import { addTime, type TimeKind } from '../studyTime';
import { level, scheduler, today, update, useProgress, type Progress } from '../srs';
import { vocabulary } from '../vocab';
import { downloadReport } from '../hindiReport';
import { Icon } from './Icons';

export const HINDI_GOAL = { from: '2026-12-28', by: '2027-12-31', hours: 1000, words: 10000 };
const KINDS: [TimeKind, string][] = [['cards', 'Cards'], ['listen', 'Listening'], ['speak', 'Speaking'], ['other', 'Added by you (tutor, shows, talking)']];

const DAY = 86400000;
const num = (date: string) => Math.round(Date.parse(date + 'T00:00:00Z') / DAY);
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/** The day each learned word was learned: the answers are replayed until every card of the word reached review. */
export function learnedDates(p: Progress, words: ReturnType<typeof vocabulary>) {
  const answers = new Map<string, [number, number][]>();
  for (const [t, id, grade] of p.log) { if (!id.startsWith('N-languages-hindi-') || !p.cards[id]) continue; const a = answers.get(id); if (a) a.push([t, grade]); else answers.set(id, [[t, grade]]); }
  const reached = (id: string) => {
    let card = createEmptyCard(new Date(0));
    for (const [t, grade] of answers.get(id) ?? []) {
      card = scheduler.next(card, new Date(t * 1000), grade as Grade).card;
      if (card.state === State.Review) return new Date(t * 1000).toLocaleDateString('en-CA');
    }
    return today();
  };
  return words.filter(w => w.ids.every(id => level(p, id) >= 2)).map(w => w.ids.map(reached).sort().pop()!);
}

/** Numbers for one goal. `byDay`: amount done on each date. */
export function pace(byDay: Map<string, number>, target: number) {
  const from = num(HINDI_GOAL.from), by = num(HINDI_GOAL.by), now = Math.min(Math.max(num(today()), from), by);
  const sum = (a: number, b: number) => [...byDay].reduce((t, [d, v]) => t + (num(d) >= a && num(d) <= b ? v : 0), 0);
  const all = [...byDay.values()].reduce((a, b) => a + b, 0);
  const monday = now - ((now + 3) % 7); // day number 0 was a Thursday
  const weekFrom = Math.max(monday, from), weekTo = Math.min(monday + 6, by);
  const need = (at: number) => Math.max(0, target - (all - sum(at, by + 3650))) / (by - at + 1);
  return {
    all, todayDone: sum(now, now), todayGoal: need(now), weekDone: sum(weekFrom, weekTo), weekGoal: need(weekFrom) * (weekTo - weekFrom + 1),
    gap: all - sum(now, now) - target * (now - from) / (by - from + 1), daysLeft: by - now + 1, weekEnds: iso(weekTo),
  };
}

const hm = (seconds: number) => { const m = Math.round(Math.abs(seconds) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60).toLocaleString('en-US')} h ${m % 60} min`; };
const count = (x: number) => { const n = Math.ceil(Math.abs(x)); return `${n.toLocaleString('en-US')} ${n === 1 ? 'word' : 'words'}`; };

function Goal({ title, total, target, p, show }: { title: string; total: string; target: string; p: ReturnType<typeof pace>; show: (x: number) => string }) {
  const goal = title === 'Practice' ? HINDI_GOAL.hours * 3600 : HINDI_GOAL.words;
  const row = (label: string, done: number, want: number) => <tr><td>{label}</td><td>{show(done)}</td><td>{show(want)}</td><td>{done >= want ? 'Done' : show(want - done)}</td></tr>;
  return <div className="vc">
    <b>{title}: {total} of {target}</b>
    <span className="mini-bar"><i style={{ width: `${Math.min(100, p.all / goal * 100)}%` }} /></span>
    <table className="vc-table">
      <thead><tr><th></th><th>Done</th><th>Goal</th><th>To go</th></tr></thead>
      <tbody>{row('Today', p.todayDone, p.todayGoal)}{row('This week', p.weekDone, p.weekGoal)}</tbody>
    </table>
    <span className="small">{Math.abs(p.gap) < 1 ? 'On pace.' : p.gap > 0 ? `${show(p.gap)} ahead of an even pace.` : `${show(-p.gap)} behind an even pace. It is already spread over the daily goal.`}</span>
  </div>;
}

export function HindiProgressPanel() {
  const p = useProgress();
  const words = useMemo(() => vocabulary('Hindi'), []);
  const [minutes, setMinutes] = useState('');
  const byKind = (k: TimeKind) => Object.values(p.days).reduce((a, d) => a + (d.hi?.[k] ?? 0), 0);
  const time = new Map(Object.entries(p.days).map(([d, v]) => [d, Object.values(v.hi ?? {}).reduce((a, b) => a + b, 0)]));
  const learned = new Map<string, number>();
  for (const d of learnedDates(p, words)) learned.set(d, (learned.get(d) ?? 0) + 1);
  const t = pace(time, HINDI_GOAL.hours * 3600), w = pace(learned, HINDI_GOAL.words);
  const add = () => { const m = Number(minutes); if (m) { addTime('other', m * 60); setMinutes(''); } };
  return (
    <div className="pt-panel">
      <b>Hindi goal: by December 31, 2027</b>
      <p className="muted small">{t.daysLeft} days left. This week ends {t.weekEnds}.</p>
      <Goal title="Practice" total={hm(t.all)} target={`${HINDI_GOAL.hours.toLocaleString('en-US')} h`} p={t} show={hm} />
      <Goal title="Words learned" total={w.all.toLocaleString('en-US')} target={HINDI_GOAL.words.toLocaleString('en-US')} p={w} show={count} />
      <p className="muted small">{words.length.toLocaleString('en-US')} words are in the app so far; the course is planned to 4,000.</p>
      <table className="vc-table">
        <thead><tr><th>Time by kind</th><th>Total</th></tr></thead>
        <tbody>{KINDS.map(([k, label]) => <tr key={k}><td>{label}</td><td>{hm(byKind(k))}</td></tr>)}</tbody>
      </table>
      <div className="vc-add">
        <span>Tutor report:</span>
        {([['en', 'English'], ['hi', 'Hindi only (हिंदी)']] as const).map(([lang, label]) =>
          <button key={lang} type="button" className="btn small" onClick={() => downloadReport(p, words, w.weekGoal - w.weekDone, w.weekEnds, lang)}><Icon name="save" size={14} /> {label}</button>)}
      </div>
      <form className="vc-add" onSubmit={e => { e.preventDefault(); add(); }}>
        <label htmlFor="hi-minutes">Add practice done elsewhere (minutes)</label>
        <input id="hi-minutes" type="number" inputMode="numeric" value={minutes} onChange={e => setMinutes(e.target.value)} />
        <button type="submit" className="btn small">Add</button>
      </form>
      <p className="muted small">Time counts while you study Hindi here and pauses when you stop touching the screen. To take time off, add a negative number.</p>
    </div>
  );
}
