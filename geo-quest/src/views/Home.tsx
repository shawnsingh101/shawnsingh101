// What used to be the Today page, now a slim bar at the top of the Library: reviews due, new cards, done today, the streak,
// and the one button that starts studying. The long "Learning now" list is gone (the Library's "Pick up where you left off"
// does that job); a first-time visitor still gets the short "How it works" below it.
import { activeNodes, buildQueue, learnMore, sessionDecks, streak, today, unseenCount, useProgress, update } from '../srs';
import { nodeId } from '../cards';
import { Icon } from '../components/Icons';
import type { Dataset } from '../types';

export function StudyBar({ ds, onStudy }: { ds: Dataset; onStudy: () => void }) {
  const p = useProgress();
  const q = buildQueue(ds, p);
  const d = p.days[today()];
  const st = streak(p);
  const active = activeNodes(p);
  const more = unseenCount(ds, p);
  const caughtUp = !q.due.length && !q.fresh.length;
  // An older version let you tick which decks a session covers; if that is still set, say so and offer to clear it.
  const picked = new Set(sessionDecks(p));
  const partial = p.settings.sessionNodes !== null && picked.size < active.length;
  return (
    <>
      {p.updates.length > 0 && (
        <div className="updates">
          <b>The world changed</b>
          {p.updates.slice(0, 3).map((u, i) => <p key={i}><small>{u.date}</small> {u.text}</p>)}
          <button className="btn ghost small" onClick={() => update(x => { x.updates = []; })}>Dismiss</button>
        </div>
      )}
      {active.length > 0 && (
        <section className="studybar" aria-label="Today">
          <div className="sb-stats">
            <div><b>{q.due.length}</b><span>reviews due</span></div>
            <div><b>{q.fresh.length}</b><span>new cards</span></div>
            <div><b>{d?.reviews ?? 0}</b><span>done today</span></div>
            {p.settings.gamify && st > 1 && <div><b className="with-icon">{st}<Icon name="flame" size={16} className="flame" /></b><span>day streak</span></div>}
          </div>
          <div className="sb-go">
            {picked.size === 0 ? <span className="muted small">No decks are ticked for studying. <button className="linkish" onClick={() => update(x => { x.settings.sessionNodes = null; })}>Use all</button></span>
              : caughtUp
                ? <>
                    <span className="caught-up"><Icon name="check" /> All caught up</span>
                    {more > 0 && <button className="btn primary" onClick={() => { learnMore(10); onStudy(); }}><Icon name="plus" /> Learn {Math.min(10, more)} more</button>}
                  </>
                : <button className="btn primary" onClick={onStudy}><Icon name="play" /> Start studying</button>}
            {partial && picked.size > 0 && <span className="muted small">{picked.size} of {active.length} decks · <button className="linkish" onClick={() => update(x => { x.settings.sessionNodes = null; })}>use all</button></span>}
          </div>
        </section>
      )}
    </>
  );
}

/** For someone who hasn't started anything yet. */
export function HowItWorks() {
  const p = useProgress();
  if (activeNodes(p).length > 0) return null;
  return (
    <section className="intro">
      <h2>How it works</h2>
      <ol>
        <li><b>Pick something</b> below (a region's countries, a history chapter, a set of paintings) and tap <b>Study</b>.</li>
        <li>Answer cards: tap places on the map, or reveal cloze sentences like <i>“The capital of Germany is <u>what?</u>”</i> and grade yourself.</li>
        <li>Cards come back on a spaced-repetition schedule (the same FSRS method Anki uses).</li>
        <li>Know half a region's countries and its <b>Capitals</b> and <b>Flags</b> unlock. The map fills in colour as you master it.</li>
        <li>Ready for more? <b>Quiz</b> yourself on a whole section; see how you're doing on <b>Me</b>.</li>
      </ol>
      <p className="muted small">All facts come from Wikidata and refresh automatically; if a capital or name changes, the affected cards are re-queued and you'll see a note here.</p>
      <button className="btn" onClick={() => { update(x => { x.active = [nodeId('eu-w', 'countries')]; }); }}>Quick start: Western Europe</button>
    </section>
  );
}
