import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStudyTime } from '../studyTime';
import { Lineage } from './Lineage';
import { CodeBlock, REPO_FILE, Rich, blankTex } from './Code';
import { BureauMap } from './BureauMap';
import { HandView } from './Blackjack';
import { AutoRecall, RecallCard, recallGrade, RECALL_LABEL, type RecallGrade } from './Recall';
import { PracticeCard } from './Practice';
import { Flow } from './Flow';
import { Stack } from './Stack';
import { Org } from './Org';
import { MemberMap } from './MemberMap';
import { ModelLineup } from './ModelLineup';
import { Graph } from './Graph';
import { Derive } from './Derive';
import { LessonReader } from './Lesson';
import { Gurbani } from './Gurbani';
import { GranthCard } from './Granth';
import { EquationPanel } from './EquationDef';
import { equationDef } from '../equations';
import { ClipPlayer, MusicReveal } from './Music';
import { Say } from './Native';
import { OriginLine } from './Origin';
const fold = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^the /, '').trim();
const latin = (x: string) => /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}]+$/u.test(x);
import { face, groupOf, placesIn, GROUPS, KIND_LABEL, LAYER_NOUN, layerFor, sectionChain, type CardRef } from '../cards';
const m0Layer = (c: { layer: string }) => c.layer;
import { answer, buildQueue, queueForCards, getProgress, update, learnMore, previews, Rating, recordQuiz, logQuizAnswer, restoreProgress, State, unseenCount, useProgress, type Grade, type Progress } from '../srs';
import { setMusicStyle, sounds, type MusicStyle } from '../sound';
import { shelfOfHistoryFolder } from '../notes';
import { autoCards, isNewCard, playable, shortDuration, stepsFor, totalSeconds, SPEED_MAX, SPEED_MIN } from '../autoplay';
import type { Dataset } from '../types';
import { WorldMap, type MapHit, type Tone } from './WorldMap';
import { Flag, Picture } from './Picture';
import { LevelProgress } from './Level';
import { nextDeck, BandMates, NodeTile } from './SkillTree';
import { EditCard } from './EditCard';
import { cardSource } from '../notes';
import { Icon } from './Icons';
import { LocalName, speakAnswer, speakNative, stopSpeaking } from './Native';
import { Listen } from './Listen';
import { Portrait, Incoming } from './Portrait';
import { Lookalikes } from './Lookalikes';
import { Inset } from './Inset';
import { Related } from './Related';
import { commonsUrl } from '../data';
import { StrataCard } from './GeoTime';
import { TableCard } from './PeriodicTable';
import { BudgetCard } from './Budget';
import { Form1040Card } from './Form1040';
import { PlaceSheet } from '../views/Atlas';

interface Item { ref: CardRef; isNew: boolean }

/** A practice quiz: any set of cards, scored, and it does NOT change your review schedule. */
export interface QuizSpec { key: string; title: string; draw: () => CardRef[] }

function srsQueue(ds: Dataset, nodes?: string[], cards?: CardRef[]): Item[] {
  const q = cards ? queueForCards(getProgress(), cards) : buildQueue(ds, getProgress(), nodes);
  const due = q.due.map(ref => ({ ref, isNew: false }));
  const fresh = q.fresh.map(ref => ({ ref, isNew: true }));
  // Mix: a few reviews, then a new card, and so on.
  const out: Item[] = [];
  while (due.length || fresh.length) { out.push(...due.splice(0, 3)); if (fresh.length) out.push(fresh.shift()!); }
  return out;
}

/** Autoplay's cards: every one that can play on its own, in the deck's order (or mixed, as set). Not your due list: this is watching, not reviewing. */
function autoItems(ds: Dataset, nodes?: string[], cards?: CardRef[], quiz?: QuizSpec): Item[] {
  const pr = getProgress(), mix = pr.settings.autoShuffle;
  const refs = quiz ? playable(pr, quiz.draw(), mix) : cards ? playable(pr, cards, mix) : autoCards(ds, pr, nodes, mix);
  return refs.map(ref => ({ ref, isNew: isNewCard(pr, ref) }));
}

export function Study({ ds, onExit: exit, quiz, goQuiz, goOpen, nodes, cards, auto = false }: { ds: Dataset; onExit: () => void; quiz?: QuizSpec; goQuiz?: () => void; goOpen?: (node: string) => void; nodes?: string[]; cards?: CardRef[]; auto?: boolean }) {
  const p = useProgress();
  const s = p.settings;
  const onExit = () => { if (s.sound) sounds.back(); exit(); };
  const [queue, setQueue] = useState<Item[]>(() => (auto ? autoItems(ds, nodes, cards, quiz) : quiz ? quiz.draw().map(ref => ({ ref, isNew: false })) : srsQueue(ds, nodes, cards)));
  // Autoplay: which step of the card is showing (0 the question, 1 the answer; a parts card has one step per part), whether it's paused, how many cards you pressed a button on.
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [away, setAway] = useState(false);   // "Are you still there?": shown after several cards with no touch
  const idle = useRef(0);                     // cards that have gone by since you last touched the screen
  const speaking = useRef(false);             // the voice is still reading an answer: the next card waits
  const [engaged, setEngaged] = useState(0);
  const [total, setTotal] = useState(queue.length);
  const [done, setDone] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [tapResult, setTapResult] = useState<{ ok: boolean; hit: MapHit } | null>(null);
  const [sessionXp, setSessionXp] = useState(0);
  const [results, setResults] = useState<{ ref: CardRef; ok: boolean }[]>([]);
  const [saved, setSaved] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null); // a related place opened from the card
  const [lesson, setLesson] = useState(false); // the deck's lesson, opened from a card's answer
  const [peek, setPeek] = useState(false);
  const [editing, setEditing] = useState(false); // Edit a card is open: keys go to the editor, not the session
  const [recallG, setRecallG] = useState<RecallGrade | null>(null); // a parts card's grade, from how many parts you had
  const wide = useWide(); // the answer map: every answer in this deck, session paused
  // Undo: a snapshot of the session (and your progress) before each answer.
  const quizStartXp = useRef(getProgress().xp); // a quiz's XP: its answers plus the score bonus at the end
  const history = useRef<{ queue: Item[]; done: number; results: typeof results; sessionXp: number; progress: Progress }[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const item = queue[0];
  useStudyTime(item?.ref.id.startsWith('N-languages-hindi-') && !away && !paused ? 'cards' : null, auto ? Infinity : 90);
  // A shuffle as the deck comes out (once per session).
  useEffect(() => { if (s.sound && queue.length) sounds.shuffle(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // "Find it on the map" cards can be flipped like flashcards instead of tapped (Settings → map questions).
  const rawFace = item ? face(item.ref) : null;
  const flipped = !!rawFace && rawFace.mode === 'tap' && (auto || s.mapMode !== 'tap');
  const f = rawFace && flipped ? { ...rawFace, mode: 'reveal' as const, blank: rawFace.blank.startsWith('where?') ? 'where?' : rawFace.blank.replace(/^tap the /, 'which ') + '?', answer: rawFace.answer === 'right here' ? 'here' : rawFace.answer } : rawFace;
  const c = item?.ref.country;
  // Music that fits what you study: folk-style for Russian or Chinese words and poems, and a period sound for each History shelf (Prehistory,
  // Ancient, European…); the usual calm music otherwise (people, ideas and the religious histories have none of their own).
  const dp = c?.deckPath, shelf = dp && dp[0] === 'History' ? shelfOfHistoryFolder(dp[1] ?? '') : undefined;
  const HISTORY_STYLE: Record<string, MusicStyle> = { Prehistory: 'prehistory', 'Ancient history': 'ancient', 'European history': 'medieval', 'Middle Eastern history': 'maqam', 'Asian history': 'chinese', 'African history': 'african', 'American history': 'american' };
  const folk: MusicStyle = dp && ['Languages', 'Poetry'].includes(dp[0]) ? (/^Russian/.test(dp[1] ?? '') ? 'russian' : /^Chinese/.test(dp[1] ?? '') ? 'chinese' : 'calm') : shelf ? HISTORY_STYLE[shelf] ?? 'calm' : 'calm';
  useEffect(() => { setMusicStyle(s.musicFolk ? folk : 'calm'); }, [folk, s.musicFolk]);
  useEffect(() => () => setMusicStyle('calm'), []);
  // Language cards say the word when they flip (Settings → "Say language words…"). Autoplay has its own reading, so it keeps quiet here.
  const inLanguages = c?.deckPath?.[0] === 'Languages';
  useEffect(() => {
    const w = c?.card?.native?.[0];
    if (revealed && inLanguages && s.speakLang && !(auto && (s.autoRead || s.autoReadQ)) && w) speakNative(w.name, w.code);
  }, [revealed, item?.ref.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (items: Item[]) => {
    quizStartXp.current = getProgress().xp;
    history.current = []; setCanUndo(false);
    setQueue(items); setTotal(items.length); setDone(0); setResults([]); setSaved(false); setRevealed(false); setTapResult(null); setStep(0); setEngaged(0);
  };

  const next = useCallback((grade: Grade) => {
    if (!item) return;
    history.current.push({ queue, done, results, sessionXp, progress: getProgress() });
    if (history.current.length > 30) history.current.shift();
    setCanUndo(true);
    setRevealed(false); setTapResult(null); setRecallG(null); setDone(d => d + 1); setStep(0);
    if (auto) setEngaged(e => e + 1);
    if (s.sound && queue.length > 1) sounds.deal(); // the next card lands
    if (quiz) {
      setResults(r => [...r, { ref: item.ref, ok: grade >= Rating.Hard }]);
      setQueue(q => q.slice(1));
      // A quiz answer also counts as a review for cards you're already learning (it never adds new cards).
      const rec = getProgress().cards[item.ref.id];
      if (rec && rec.c.state !== State.New) answer(item.ref, grade, false, true); else logQuizAnswer(item.ref, grade);
      return;
    }
    const before = getProgress().xp;
    const card = answer(item.ref, grade, item.isNew);
    setSessionXp(x => x + getProgress().xp - before);
    setQueue(q => {
      const rest = q.slice(1);
      // Still in a learning step (minutes away)? Bring it back a few cards later.
      if (card.state !== State.Review && card.due.getTime() - Date.now() < 20 * 60000) {
        const pos = Math.min(rest.length, 4);
        return [...rest.slice(0, pos), { ref: item.ref, isNew: false }, ...rest.slice(pos)];
      }
      return rest;
    });
  }, [item, quiz, auto, queue, done, results, sessionXp, s.sound]);

  /** Autoplay: on to the next card without a grade. Nothing is recorded; undo still brings it back. */
  const skip = useCallback(() => {
    if (!item) return;
    history.current.push({ queue, done, results, sessionXp, progress: getProgress() });
    if (history.current.length > 30) history.current.shift();
    setCanUndo(true);
    setRevealed(false); setTapResult(null); setRecallG(null); setDone(d => d + 1); setStep(0);
    if (s.sound && queue.length > 1) sounds.deal();
    setQueue(q => q.slice(1));
    if (auto && s.autoAway > 0 && ++idle.current >= s.autoAway) setAway(true);
  }, [item, queue, done, results, sessionXp, s.sound, auto, s.autoAway]);

  const undo = useCallback(() => {
    // First undo a map tap that hasn't been graded yet; otherwise go back one answer.
    if (tapResult) { setTapResult(null); setRevealed(false); return; }
    const h = history.current.pop();
    if (!h) return;
    restoreProgress(h.progress);
    setQueue(h.queue); setDone(h.done); setResults(h.results); setSessionXp(h.sessionXp); setSaved(false);
    setRevealed(false); setTapResult(null); setStep(0);
    setCanUndo(history.current.length > 0);
  }, [tapResult]);

  const reveal = useCallback(() => { if (!revealed) { setRevealed(true); if (s.sound) sounds.flip(); } }, [revealed, s.sound]);

  /** "I don't know" on a map question: show where it is, counted as missed. */
  const dontKnow = () => {
    if (!f || f.mode !== 'tap' || tapResult) return;
    setTapResult({ ok: false, hit: { countryId: null, name: '' } }); setRevealed(true);
    if (s.sound) sounds.flip();
  };

  const onTap = (hit: MapHit) => {
    if (!f || f.mode !== 'tap' || tapResult) return;
    // A tap on a different kind of thing (a country while looking for a river) is a slip, not an answer.
    const hitLayer = hit.countryId ? ds.byId.get(hit.countryId)?.layer : 'country';
    if (hitLayer !== mp!.layer) {
      setNudge(`Tap a ${{ note: 'card', sub: c?.noun ?? 'region', country: 'country', water: 'sea or ocean', river: 'river', lake: 'lake', cn: 'province', us: 'state', senate: 'state', terr: 'territory', site: 'site', peak: 'mountain', range: 'mountain range', art: 'work', road: 'highway', desert: 'desert', person: 'person' }[mp!.layer]}`);
      setTimeout(() => setNudge(null), 1400);
      return;
    }
    const ok = hit.countryId === mp!.id;
    setTapResult({ ok, hit }); setRevealed(true);
    if (s.sound) (ok ? sounds.right : sounds.wrong)();
  };

  // Phone shortcut: once the answer is showing, a tap on empty space grades it, left half Again, right half Good. Anything that is
  // already a button, link, picture, map or text box keeps its own job, so this only catches taps that would otherwise do nothing.
  const halfTap = (e: import('react').MouseEvent<HTMLDivElement>) => {
    if (!revealed || !f || f.mode !== 'reveal' || !pv || auto || peek || away || editing || sheet || lesson) return;
    if (f.table || (f.recall && recallG !== null)) return; // parts and table cards have one "Next" button instead
    if (f.practice || tapResult) return;
    if (!window.matchMedia('(pointer: coarse)').matches) return; // phones and tablets only; a mouse user has the buttons and keys
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select, summary, label, img, svg, canvas, [role="button"], [role="dialog"], .gallery, .lightbox, .study-top, .study-map, .grades, kbd')) return;
    if (window.getSelection()?.toString()) return; // selecting text is not a grade
    next((e.clientX < window.innerWidth / 2 ? Rating.Again : Rating.Good) as Grade);
  };

  // Keyboard: space/enter to reveal, 1-4 to grade.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (peek) { if (e.key === 'Escape') setPeek(false); return; } // paused while the answer map is open
      if (away) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stillHere(); } return; }
      if (editing) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
      if (!f) return;
      if (auto && !(e.target as HTMLElement | null)?.closest?.('textarea, input')) {
        if (e.key === 'p' || e.key === 'P') { setPaused(x => !x); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); skip(); return; }
        if (e.key === 'ArrowLeft') { e.preventDefault(); undo(); return; }
      }
      // Typing in a practice card's editor is typing, not a shortcut; and a practice card flips by passing (or giving up).
      if ((e.target as HTMLElement | null)?.closest?.('textarea, input')) return;
      if (!revealed && (f.practice || ((f.recall || f.table) && !auto))) return; // a parts card handles its own keys until every part is checked
      if (!revealed && (e.key === ' ' || e.key === 'Enter') && f.mode === 'reveal') { e.preventDefault(); reveal(); }
      else if (!revealed && (e.key === ' ' || e.key === 'Enter') && f.mode === 'tap') { e.preventDefault(); dontKnow(); }
      // 1 Again · 2 Hard · 3 Good · 4 Easy (space = Good), like Anki. A missed map tap can only be "Again".
      else if (revealed && ['1', '2', '3', '4'].includes(e.key)) next((tapResult && !tapResult.ok ? Rating.Again : +e.key) as Grade);
      else if (auto && revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (durs && step < durs.length - 1) setStep(step + 1); else skip(); } // autoplay: space moves on, it grades nothing
      else if (revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); next(tapResult ? (tapResult.ok ? Rating.Good : Rating.Again) : recallG ?? Rating.Good); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [f, revealed, reveal, next, skip, auto, step, tapResult, quiz, undo, peek, editing, away]); // eslint-disable-line react-hooks/exhaustive-deps

  // Autoplay's clock. The steps of this card in seconds, a timer that runs while nothing is open or paused, and a bar that
  // drains with it (CSS, so it costs nothing to redraw). Pausing keeps what is left of the step.
  const durs = auto && item ? stepsFor(item.ref, s) : null;
  const halted = paused || away || peek || editing || !!sheet || lesson;
  const stillHere = () => { idle.current = 0; setAway(false); };
  const stepKey = item ? `${item.ref.id}:${done}:${step}:${s.autoSpeed}` : '';
  const clock = useRef({ key: '', left: 0 });
  useEffect(() => {
    if (!auto || !item || !durs) return;
    const c = clock.current;
    if (c.key !== stepKey) { c.key = stepKey; c.left = (durs[Math.min(step, durs.length - 1)] / s.autoSpeed) * 1000; }
    if (halted) return;
    const t0 = Date.now();
    let id: ReturnType<typeof setTimeout>;
    const go = () => { if (speaking.current) { id = setTimeout(go, 250); return; } if (step + 1 < durs.length) { setStep(step + 1); if (step === 0) reveal(); } else skip(); }; // the voice finishes before the card moves on
    id = setTimeout(go, Math.max(0, c.left));
    return () => { clearTimeout(id); c.left -= Date.now() - t0; };
  }, [auto, item, durs, stepKey, halted, step, s.autoSpeed, reveal, skip]);
  // Read the answer aloud when it comes up (Settings → Autoplay). Pausing, a new card or leaving stops the voice.
  useEffect(() => {
    if (!auto || !item || !f || halted || !(s.autoRead || s.autoReadQ)) return;
    const clean = (t: string) => t.replace(/\{\{|\}\}|[*_`]/g, '').replace(/\s+/g, ' ').trim();
    // The question is the sentence with "blank" where the answer goes; each answer is read as it comes up.
    const ask = f.parts ? f.parts.map(x => typeof x === 'string' ? x : x.hint ?? 'what?').join('') // grouped blanks: the hidden ones say their hint ("what?"), the rest are read as written
      : f.recall || f.practice || f.frontBack || !f.blank ? f.pre : `${f.pre} ${f.blank} ${f.hidePostUntilReveal ? '' : f.post}`;
    const text = step === 0 ? (s.autoReadQ && !f.listen ? ask : '') // a listening card speaks for itself
      : !s.autoRead ? '' : f.recall ? (f.recall.steps[step - 1]?.answer ?? '') : step === 1 && !f.answerFlag ? f.answer : '';
    speaking.current = !!text && speakAnswer(clean(text), s.autoSpeed, () => { speaking.current = false; });
    return () => { speaking.current = false; stopSpeaking(); };
  }, [auto, s.autoRead, s.autoReadQ, stepKey, halted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { stopSpeaking(); }, []);
  // Any touch, click or key means you're there.
  useEffect(() => {
    if (!auto) return;
    const h = () => { idle.current = 0; };
    window.addEventListener('pointerdown', h); window.addEventListener('keydown', h);
    return () => { window.removeEventListener('pointerdown', h); window.removeEventListener('keydown', h); };
  }, [auto]);
  // Flipping by hand (a tap on the card) moves the clock to the answer.
  useEffect(() => { if (auto && revealed && step < 1) setStep(1); }, [auto, revealed, step]);
  // A hidden tab pauses it: it shouldn't run through your cards while you're away.
  useEffect(() => {
    if (!auto) return;
    const h = () => { if (document.hidden) setPaused(true); };
    document.addEventListener('visibilitychange', h);
    return () => document.removeEventListener('visibilitychange', h);
  }, [auto]);
  const left = useMemo(() => (auto ? totalSeconds(queue.map(i => i.ref), s) : 0), [auto, queue, s.autoSpeed, s.autoFront, s.autoBack]); // eslint-disable-line react-hooks/exhaustive-deps
  const speed = (by: number) => update(x => { x.settings.autoSpeed = Math.round(Math.min(SPEED_MAX, Math.max(SPEED_MIN, x.settings.autoSpeed + by)) * 100) / 100; });

  // The place shown on the map: itself, or for a senator, their state.
  const mp = c ? (c.layer === 'senate' ? ds.byId.get(c.place ?? c.state!) ?? c : item.ref.kind === 'siteCountry' || item.ref.kind === 'artWhere' || item.ref.kind === 'personBorn' ? ds.byId.get(c.country!) ?? c : c) : null;
  const group = c ? groupOf(c) : null;
  const regionIds = useMemo(() => (group ? placesIn(ds, group.id).map(x => x.id) : []), [ds, group]);
  // For "reveal" map cards (capitals, cities) start wider than the region so the map doesn't give it away:
  // all 50 states, or the whole continent.
  const wideIds = useMemo(() => (group ? GROUPS.filter(g => g.section === group.section && g.layer === group.layer).flatMap(g => placesIn(ds, g.id).map(x => x.id)) : []), [ds, group]);
  const focus = useMemo(() => {
    if (!item || !f || f.map === 'none') return null;
    if (f.map === 'reveal') return revealed
      ? { ids: [mp!.id], key: item.ref.id + ':r', keepCenter: true, pad: 0.5 }
      : { ids: wideIds, key: (group?.section ?? '') + ':wide' };
    // Flipped map card, now revealed: fly to the answer.
    if (flipped && revealed) return { ids: [mp!.id], key: item.ref.id + ':r', keepCenter: true, pad: c!.layer === 'lake' ? 0.3 : c!.layer === 'river' ? 0.55 : 0.5 };
    // Seas are small inside a big region: zoom right to them. Countries/provinces show their neighbourhood.
    // Rivers & lakes: centred, with some surroundings so you can get your bearings.
    if (f.map === 'highlight') return ['water', 'river', 'lake', 'range', 'road', 'desert'].includes(c!.layer)
      ? { ids: [c!.id], key: item.ref.id + ':h', pad: c!.layer === 'water' ? 0.85 : c!.layer === 'river' || c!.layer === 'range' || c!.layer === 'road' || c!.layer === 'desert' ? 0.55 : 0.3 }
      : { ids: [mp!.id, ...regionIds], key: item.ref.id + ':h' };
    return { ids: regionIds, key: group!.id };
  }, [item, f, c, mp, regionIds, wideIds, group, flipped, revealed]);

  // Save the quiz score once, when the last card is answered.
  useEffect(() => {
    if (quiz && !auto && !item && results.length && !saved) {
      recordQuiz(quiz.key, results.filter(r => r.ok).length, results.length);
      setSaved(true);
      if (s.sound) (results.filter(r => r.ok).length / results.length >= 0.9 ? sounds.medal : sounds.level)();
    }
  }, [quiz, auto, item, results, saved, s.sound]);

  // "Next deck": the deck after this one in the skill tree (or the first of the next banner), offered when a session of one deck ends.
  const thisDeck = nodes?.length === 1 ? nodes[0] : quiz?.key.startsWith('grp:') ? quiz.key.slice(4) + '/notes' : null;
  const nx = goOpen && thisDeck && !cards ? nextDeck(thisDeck) : null;
  const [pick, setPick] = useState<{ label: string; decks: { title: string; node: string }[] } | null>(null);
  const choose = (n: { label: string; decks: { title: string; node: string }[] }) => { if (n.decks.length === 1) goOpen?.(n.decks[0].node); else setPick(n); };
  // The next deck and the rest of its banner, drawn as they are in the tree; tapping one opens its sheet (study, quiz, autoplay…).
  const mates = nx && goOpen && thisDeck ? <div className="study-next">
    {nx.node && <div className="band-next-wrap"><b>{nx.band ? `Next banner: ${nx.band}` : 'Next'}</b><NodeTile node={nx.node} ds={ds} onPick={choose} /></div>}
    <BandMates node={thisDeck} ds={ds} onPick={choose} skip={nx.node || undefined} />
    {pick && <div className="band-pick"><b>{pick.label}</b>{pick.decks.map(d => <button key={d.node} className="btn small" onClick={() => goOpen(d.node)}>{d.title}</button>)}</div>}
  </div> : null;
  if (!item || !f || !c) {
    if (auto) return (
      <div className="study-done">
        <div className="medal-big"><Icon name={total ? 'check' : 'globe'} size={44} /></div>
        <h2>{total ? 'Autoplay finished' : 'Nothing to play'}</h2>
        <p>{total ? `${total} cards played${engaged ? `, ${engaged} you pressed a button on` : ''}.` : 'No cards here can play on their own.'}</p>
        {s.gamify && sessionXp > 0 && <LevelProgress gained={sessionXp} />}
        <div className="row">
          {total > 0 && <button className="btn primary" onClick={() => restart(autoItems(ds, nodes, cards, quiz))}><Icon name="play" /> Play again</button>}
          <button className="btn" onClick={onExit}>Back</button>
        </div>
        <p className="muted small">Cards you didn't press a button on weren't counted as right or wrong.</p>
      </div>
    );
    if (quiz) {
      const score = results.filter(r => r.ok).length;
      const pct = results.length ? Math.round((100 * score) / results.length) : 0;
      const best = p.quizBest[quiz.key];
      const missed = results.filter(r => !r.ok);
      return (
        <div className="study-done">
          <div className={'medal-big' + (pct >= 90 ? ' gold' : '')}><Icon name={pct >= 90 ? 'medal' : 'target'} size={44} /></div>
          <h2>{quiz.title}</h2>
          <p className="score">{score} / {results.length} <span>({pct}%)</span></p>
          {best && <p className="muted">Best: {best.best}/{best.total} ({Math.round((100 * best.best) / best.total)}%){pct >= 90 ? ' · medal earned' : ' · 90% earns a medal'}</p>}
          {s.gamify && <LevelProgress gained={p.xp - quizStartXp.current} />}
          {missed.length > 0 && (
            <div className="missed-list">
              <b>To review</b>
              <ul>{missed.map(m => { const mf = face(m.ref); return <li key={m.ref.id}>{mf.pre}{mf.frontBack ? ' → ' : ''}<b>{mf.answerFlag ? m.ref.country.name + "'s flag" : mf.mode === 'tap' ? m.ref.country.name : mf.answer}</b>{mf.post}</li>; })}</ul>
            </div>
          )}
          <div className="row">
            <button className="btn" onClick={() => restart(quiz.draw().map(ref => ({ ref, isNew: false })))}>Try again</button>
            <button className="btn primary" onClick={onExit}>Done</button>
          </div>
          {mates}
          <p className="muted small">Quizzes don't add new cards to your schedule; answers on cards you're already learning count as reviews.</p>
        </div>
      );
    }
    const more = cards ? queueForCards(p, cards, Infinity).fresh.length : unseenCount(ds, p, nodes);
    return (
      <div className="study-done">
        <div className="medal-big"><Icon name={total ? 'check' : 'globe'} size={44} /></div>
        <h2>{total ? 'Session complete' : 'Nothing due right now'}</h2>
        <p>{total ? `${done} answers.` : 'Your reviews are done for now.'}</p>
        {s.gamify && total > 0 && <LevelProgress gained={sessionXp} />}
        <div className="row">
          {more > 0 && <button className="btn primary" onClick={() => { if (!cards) learnMore(10); restart(srsQueue(ds, nodes, cards)); }}><Icon name="plus" /> Learn {Math.min(cards ? 20 : 10, more)} more</button>}
          {goQuiz && <button className="btn" onClick={goQuiz}><Icon name="target" /> Practice quiz</button>}
          <button className="btn" onClick={onExit}>Back</button>
        </div>
        {mates}
      </div>
    );
  }

  // The answer in its own language, for the speaker beside it: from the card (art, music, people), or a note card's
  // native line when it is the answer itself (spelled the same: Filippo Brunelleschi, said in Italian).
  const noteNative = item.ref.kind === 'note' ? c.native?.[0] : null;
  const say = f.say ?? (noteNative && fold(noteNative.name) === fold(f.answer) ? noteNative : null);
  // What the speaker says: a person's name written our way as the card shows it; anything else in its own form
  // (La Gioconda for "the Mona Lisa", which is then shown under the answer too).
  const sayText = say ? ((f.say?.asWritten && latin(say.name)) ? f.answer : say.name) : null;
  const pv = revealed ? previews(item.ref) : null;
  // Intervals only mean something for cards in your schedule (a quiz on unseen cards doesn't schedule them).
  const showIntervals = !quiz || (getProgress().cards[item.ref.id]?.c.state ?? State.New) !== State.New;
  const showMap = f.map !== 'none';
  // A US deck (US rivers, Interstates, anything under United States): its map shows state lines, and names states.
  const inUS = m0Layer(c) === 'road' || sectionChain(group?.section ?? '').some(x => /United States/.test(x));
  const sidePic = !showMap && wide && !!f.picture && (s.pictures || !!f.promptPicture);
  const wrongName = tapResult && !tapResult.ok ? tapResult.hit.name : null;
  const extra = layerFor(c);

  const tones: Record<string, Tone> = {};
  const labels: Record<string, string> = {};
  const m = mp!;
  if (f.map === 'highlight') { tones[m.id] = 'accent'; if (revealed) labels[m.id] = m.name; }
  if (flipped && revealed) { tones[m.id] = 'right'; labels[m.id] = m.name; }
  if (f.map === 'reveal' && revealed) { tones[m.id] = 'accent'; labels[m.id] = m.name; }
  if (tapResult) {
    tones[m.id] = 'right'; labels[m.id] = m.name;
    if (!tapResult.ok && tapResult.hit.countryId) { tones[tapResult.hit.countryId] = 'wrong'; labels[tapResult.hit.countryId] = tapResult.hit.name; }
  }
  // Lock-on brackets: around the place being asked about, then ✓ / ✗ once you've answered on the map.
  const target = !s.targetBox ? null
    : tapResult ? { id: m.id, status: tapResult.ok ? 'right' as const : 'wrong' as const }
    : f.map === 'highlight' || (flipped && revealed) || (f.map === 'reveal' && revealed) ? { id: m.id } : null;
  const cap = c.capitals[0];
  const pins = revealed && item.ref.kind.startsWith('capital') && cap?.lon != null ? [{ lon: cap.lon, lat: cap.lat!, label: cap.name }]
    : revealed && item.ref.kind.startsWith('largestCity') && c.largestCity ? [{ lon: c.largestCity.lon, lat: c.largestCity.lat, label: c.largestCity.name }]
    : revealed && item.ref.kind === 'siteCountry' && c.lon != null ? [{ lon: c.lon, lat: c.lat!, label: c.name }]
    : revealed && item.ref.kind === 'artWhere' && c.lon != null ? [{ lon: c.lon, lat: c.lat!, label: (c.museum ?? c.name).split(',')[0] }]
    : revealed && item.ref.kind.startsWith('highest') && c.highest ? [{ lon: c.highest.lon, lat: c.highest.lat, label: c.highest.name }] : [];

  return (
    <div className={'study' + (showMap ? ' with-map' : ' no-map') + (sidePic ? ' side-pic' : '') + (auto ? ' auto-on' : '')} onClick={halfTap}>
      <div className="study-top">
        <button className="btn ghost icon-btn" onClick={onExit} aria-label="End session"><Icon name="x" /></button>
        <div className="bar"><div style={{ width: `${(done / Math.max(1, done + queue.length)) * 100}%` }} /></div>
        <span className="count">{auto ? `${queue.length} left · ≈ ${shortDuration(left)}` : quiz ? `${done + 1} / ${total}` : `${queue.length} left`}</span>
        {auto && <>
          <button className="btn ghost small" onClick={() => setPaused(x => !x)} title="Pause or resume (P)" aria-pressed={paused}><Icon name={paused ? 'play' : 'pause'} size={15} /><span className="lbl"> {paused ? 'Resume' : 'Pause'}</span></button>
          <span className="auto-speed" title="How fast the cards run; your choice is kept">
            <button className="btn ghost small" onClick={() => speed(-0.15)} disabled={s.autoSpeed <= SPEED_MIN} aria-label="Slower">−</button>
            <span>{s.autoSpeed.toFixed(2).replace(/0$/, '')}×</span>
            <button className="btn ghost small" onClick={() => speed(0.15)} disabled={s.autoSpeed >= SPEED_MAX} aria-label="Faster">+</button>
          </span>
        </>}
        {rawFace?.mode === 'tap' && !auto && (
          <button className="btn ghost small mode-toggle" title="How map questions work (also in Settings)"
            onClick={() => { update(x => { x.settings.mapMode = x.settings.mapMode === 'tap' ? 'flip' : 'tap'; }); setTapResult(null); setRevealed(false); }}>
            <Icon name={s.mapMode === 'tap' ? 'pin' : 'book'} size={15} /> {s.mapMode === 'tap' ? 'Tap mode' : 'Flip mode'}
          </button>
        )}
        {f.map !== 'none' && <button className="btn ghost small" onClick={() => setPeek(true)} title="See every answer in this deck on the map (pauses the session)"><Icon name="eye" size={15} /> Peek</button>}
        {(canUndo || tapResult) && <button className="btn ghost small undo" onClick={undo} title="Undo (⌘Z / Ctrl+Z)"><Icon name="undo" size={15} /><span className="lbl"> Undo</span></button>}
        {revealed && <button className="btn ghost small" onClick={() => setEditing(true)} title="Fix this card: it goes into My changes, sent to GitHub for you to approve"><Icon name="pencil" size={15} /><span className="lbl"> Edit</span></button>}
  {auto && durs && <div className="auto-bar" aria-hidden="true"><i key={stepKey} className={revealed ? 'back' : ''} style={{ animationDuration: `${durs[Math.min(step, durs.length - 1)] / s.autoSpeed}s`, animationPlayState: halted ? 'paused' : 'running' }} /></div>}
      </div>
      {away && (
        <div className="still-there" role="alertdialog" aria-labelledby="still-t">
          <div>
            <h2 id="still-t">Are you still there?</h2>
            <p className="muted">Autoplay paused after {s.autoAway} cards with no touch. {queue.length} left.</p>
            <button className="btn primary big" autoFocus onClick={stillHere}><Icon name="play" /> I'm still here, keep going</button>
            <button className="btn ghost" onClick={onExit}>Stop</button>
          </div>
        </div>
      )}
      {editing && <EditCard cardRef={item.ref} onClose={() => setEditing(false)} />}
      {nudge && <div className="nudge">{nudge}</div>}
      {peek && (() => {
        // The answer map: every place in this deck named on the map (capitals pinned when the card is about capitals).
        // Cards can't be answered while it's open.
        const placesHere = GROUPS.filter(g => g.section === group!.section && g.layer === group!.layer).flatMap(g => placesIn(ds, g.id)).filter((x, i, all) => all.findIndex(y => y.id === x.id) === i);
        const capitals = item.ref.kind.startsWith('capital');
        const peekLayer = m.layer === 'senate' ? null : layerFor(m);
        const peekLayers = peekLayer === 'road' ? ['us', 'road'] : peekLayer === 'river' ? (inUS ? ['us', 'lake', 'river'] : ['lake', 'river']) : peekLayer === 'peak' ? ['range', 'peak'] : peekLayer === 'sub' && ds.byId.get(m.parent ?? '')?.layer === 'us' ? ['us', 'sub'] : peekLayer ? [peekLayer] : [];
        const ids = placesHere.map(x => (x.layer === 'senate' ? x.place ?? x.state ?? x.id : x.id));
        const names = Object.fromEntries(placesHere.map(x => [x.layer === 'senate' ? x.place ?? x.state ?? x.id : x.id, x.layer === 'road' ? x.short ?? x.name : x.layer === 'senate' ? x.name : x.name]));
        return (
          <div className="peek" role="dialog" aria-label="Answer map">
            <div className="peek-head">
              <span><Icon name="eye" size={16} /> <b>Answer map</b> · {group!.section} · {placesHere.length} {group!.nouns ?? LAYER_NOUN[group!.layer]} <span className="muted small">(session paused)</span></span>
              <button className="btn small primary" onClick={() => setPeek(false)}>Back to the cards</button>
            </div>
            <WorldMap ds={ds} className="peek-map" recenter layers={peekLayers as never} focus={{ ids, key: 'peek' }} hide={id => !ids.includes(id)}
              tones={Object.fromEntries(ids.map(id => [id, 'answer' as const]))} labels={capitals ? {} : names}
              pins={capitals ? placesHere.filter(x => x.capitals[0]?.lon != null).map(x => ({ lon: x.capitals[0].lon!, lat: x.capitals[0].lat!, label: x.capitals[0].name })) : []}
              outline={m.layer === 'sub' && m.parent ? [m.parent] : []} subFilter={m.layer === 'sub' ? (id => ds.byId.get(id)?.parent === m.parent) : undefined} contextLabels={inUS ? 'states' : 'countries'} />
          </div>
        );
      })()}

      {showMap && (<div className="map-wrap">
        <WorldMap ds={ds} className="study-map" recenter layers={extra === 'road' ? ['us', 'road'] : extra === 'river' ? (inUS ? ['us', 'lake', 'river'] : ['lake', 'river']) : extra === 'peak' ? ['range', 'peak'] : extra === 'us' ? ['us', 'lake'] : extra === 'sub' && ds.byId.get(c.parent ?? '')?.layer === 'us' ? ['us', 'sub'] : extra ? [extra] : []} hide={id => !regionIds.includes(id)} tones={tones} labels={labels} pins={pins} target={target} focus={focus}
          dim={id => group?.layer === m.layer && !(f.map === 'reveal' ? wideIds : regionIds).includes(id) && ds.byId.get(id)?.layer === m.layer}
          strong={['sub', 'us', 'cn'].includes(m.layer) ? (id => regionIds.includes(id) || wideIds.includes(id)) : undefined}
          outline={m.layer === 'sub' && m.parent ? [m.parent] : m.layer === 'us' ? ['Q30'] : m.layer === 'cn' ? ['Q148'] : []}
          subFilter={m.layer === 'sub' ? (id => ds.byId.get(id)?.parent === m.parent) : undefined} onTap={f.mode === 'tap' ? onTap : undefined}
          // Country & state names for bearings, offered only when they can't give the answer away (rivers, roads, peaks…).
          contextLabels={!['river', 'lake', 'road', 'range', 'peak', 'site', 'water', 'desert'].includes(m.layer) ? false : inUS ? 'states' : 'countries'} />
          {(f.map === 'highlight' || revealed || tapResult) && (m.layer === 'country' || m.layer === 'terr') && (
            <Inset place={m} label={revealed || tapResult ? m.name : 'Close-up'} />
          )}
        </div>
      )}

      {/* Laptop, no map: the picture fills the left half (where the map would be), so the card never needs scrolling. */}
      {sidePic && <div className="side-picture">
        {f.promptPicture || revealed ? <><Picture {...f.picture!} caption={f.promptPicture && !revealed ? '?' : f.picture!.caption} hideCaption={f.promptPicture && !revealed} />
          {f.picture2 && (f.picture2.prompt || revealed) && <Picture file={f.picture2.file} caption={f.picture2.caption} single />}</>
          : <div className="side-placeholder"><Icon name="image" size={28} /><span>The picture shows when you flip the card</span></div>}
      </div>}
      <div className="card-wrap">
        <article className={'card' + (revealed ? ' revealed' : '')} onClick={() => f.mode === 'reveal' && !f.practice && !f.recall && !f.table && reveal()}>
          <div className="card-meta">
            {quiz ? <span>{quiz.title}</span> : <span>{group?.name}</span>}<span>{item.ref.kind === 'note' ? c.name : (c.building && item.ref.kind === 'artMaker' ? 'Who designed it?' : c.book && item.ref.kind === 'artMaker' ? 'Who wrote it?' : KIND_LABEL[item.ref.kind])}</span>{item.isNew && <span className="new">new</span>}
          </div>
          {f.asOf && <p className="as-of" title="True as of this date; the weekly briefing updates it when things change">As of {f.asOf}</p>}
          {f.audio && <ClipPlayer key={item.ref.id} file={f.audio.file} start={f.audio.start} />}
          {!sidePic && f.promptPicture && f.picture && <div className={'prompt-picture' + (f.picture2?.prompt ? ' pair' : '')}><Picture {...f.picture} caption={revealed ? f.picture.caption : '?'} hideCaption={!revealed} />
            {f.picture2?.prompt && <Picture file={f.picture2.file} caption={f.picture2.caption} single />}</div>}
          {f.promptFlag && <Flag file={c.flag ?? null} name="?" className="prompt-flag" size={480} eager />}
          {/* Interstates: the route sign beside the question (once flipped when the number is what's being asked) */}
          {c.layer === 'road' && c.image && item.ref.kind !== 'roadShield' && (revealed || item.ref.kind === 'locate') && <img className="card-shield" src={commonsUrl(c.image, 160)} alt={`${c.short ?? c.name} sign`} />}
          {f.person && <Portrait photo={f.person.photo} wiki={c.wiki} show={f.person.when === 'before' || revealed} name={revealed ? c.name : undefined} party={c.party} />}
          {/* Code with the question: above the sentence ("This prints ___."), or holding the blank itself */}
          {f.code && !f.code.text.includes('\u0000') && (f.code.lang === 'flow' ? <Flow text={f.code.text} /> : f.code.lang === 'stack' ? <Stack text={f.code.text} /> : f.code.lang === 'org' ? <Org text={f.code.text} /> : f.code.lang === 'graph' ? <Graph text={f.code.text} revealed={revealed} /> : f.code.lang === 'derive' ? <Derive text={f.code.text} /> : f.code.lang === 'gurbani' ? <Gurbani text={f.code.text} /> : <CodeBlock text={f.code.text} lang={f.code.lang} />)}
          {f.hand && <HandView hand={f.hand} revealed={revealed} />}
          {f.bureau && <BureauMap ds={ds} iso3={f.bureau} revealed={revealed} />}
          {f.members && <MemberMap ds={ds} code={f.members.code} whose={f.members.whose} revealed={revealed} />}
          {f.recall && auto ? <AutoRecall r={f.recall} prompt={f.pre} shown={Math.max(0, step)} />
          : f.recall ? <RecallCard key={item.ref.id + ':' + done} r={f.recall} prompt={f.pre} done={revealed} onDone={(got, n) => { setRecallG(recallGrade(got, n)); reveal(); }} />
          : f.table ? <TableCard key={item.ref.id + ':' + done} q={f.table} prompt={f.pre} done={revealed} auto={auto} onDone={g => { setRecallG(g); setRevealed(true); }} onNext={() => next(recallG!)} />
          : f.practice ? <PracticeCard key={item.ref.id} p={f.practice} prompt={f.pre} revealed={revealed} onDone={reveal} />
          : f.code?.text.includes('\u0000') ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            {f.code.lang === 'derive' ? <Derive text={f.code.text} blank={revealed ? <span className="fill"><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>} blankTeX={blankTex(revealed, f.answer, f.blank)} />
            : f.code.lang === 'gurbani' ? <Gurbani text={f.code.text} blank={revealed ? <span className="fill"><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>} />
            : f.code.lang === 'flow' || f.code.lang === 'stack' || f.code.lang === 'org'
              ? (f.code.lang === 'flow' ? <Flow text={f.code.text} blank={revealed ? <span className="fill"><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>} /> : f.code.lang === 'org' ? <Org text={f.code.text} blank={revealed ? <span className="fill"><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>} /> : <Stack text={f.code.text} blank={revealed ? <span className="fill"><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>} />)
              : <CodeBlock text={f.code.text} lang={f.code.lang} blank={revealed ? <span className="fill">{f.answer}</span> : <span className="blank">{f.blank}</span>} />}
          </> : f.form1040 ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            <Form1040Card line={f.form1040} revealed={revealed} />
          </> : f.budget ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            <BudgetCard which={f.budget} revealed={revealed} />
          </> : f.strata ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            <StrataCard unit={f.strata} revealed={revealed} />
          </> : f.parts ? <p className="cloze">
            {f.parts.map((x, i) => typeof x === 'string' ? <span key={i}><Rich before={x} /></span>
              : revealed ? <span key={i} className="fill">{x.answer}</span> : <span key={i} className="blank">{x.hint ?? 'what?'}</span>)}
          </p> : f.granth ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            <GranthCard name={f.granth} revealed={revealed} />
          </> : f.listen ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            <Listen key={item.ref.id + ':' + done} {...f.listen} revealed={revealed} />
            {revealed && <p className="back"><Rich before={f.answer} /></p>}
          </> : f.frontBack ? <>
            <p className="cloze front"><Rich before={f.pre} /></p>
            {revealed && <p className="back"><Rich before={f.answer} /></p>}
          </> : <p className="cloze">
            <Rich before={f.pre} blank={<>
              {f.answerFlag
                ? (revealed ? <span className="fill"><Flag file={c.flag ?? null} name={c.name} className="answer-flag" eager /></span> : <span className="blank">{f.blank}</span>)
                : (revealed ? <span className={'fill' + (tapResult && !tapResult.ok ? ' missed' : '')}><Rich before={f.answer} /></span> : <span className="blank">{f.blank}</span>)}
              {/* The speaker sits by the text it says: beside the green answer when that's how the name is written in its own
                  language too (Leonardo da Vinci, said in Italian); otherwise beside the own-language name under it (La Gioconda). */}
              {revealed && say && fold(sayText!) === fold(f.answer) && <Say text={sayText!} code={say.code} />}
            </>} after={f.hidePostUntilReveal && !revealed ? '.' : f.post} blankTeX={blankTex(revealed, f.answer, f.blank)} />
          </p>}
          {/* Art, books, music, people: the answer's own-language name, only when it's written differently (Достоевский, 葛飾北斎). */}
          {revealed && c.layer === 'art' && say && fold(sayText!) !== fold(f.answer) && <div className="local"><span className="native" title={say.lang}><bdi>{say.name}</bdi>{(say.roman ?? (c.zh && say.name === c.zh.han ? c.zh.pinyin : null)) && <span className="py">{say.roman ?? c.zh!.pinyin}</span>}<Say text={sayText!} code={say.code} /></span></div>}
          {revealed && !f.listen && c.layer !== 'art' && !(item.ref.kind === 'note' && say && !c.species) && (!/^(currency|senator|note)/.test(item.ref.kind) || (item.ref.kind === 'note' && (!!c.native?.length || !!c.species))) && (
            <div className="local">
              {c.species && <i className="species" title="Scientific name">{c.species}</i>}
              {item.ref.kind.startsWith('largestCity') && c.largestCity && !c.largestCity.isCapital ? <LocalName place={c} capital={c.largestCity as unknown as typeof cap} showLang />
              : item.ref.kind.startsWith('capital') && cap ? <>
                <LocalName place={c} capital={cap} showLang />
                {item.ref.kind !== 'capital' && <LocalName place={c} showLang />}
              </> : <LocalName place={c} showLang />}
            </div>
          )}
          {revealed && f.origin && <OriginLine ds={ds} o={f.origin} />}
          {revealed && c.incoming && <Incoming inc={c.incoming} current={c.name} />}
          {revealed && item.ref.kind.startsWith('flag') && <Lookalikes ds={ds} place={c} />}
          {wrongName && <p className="miss">You tapped <b>{wrongName}</b>.</p>}
          {revealed && f.note && !c.music && <CardNote note={f.note} code={item.ref.kind === 'note' ? c.native?.[0]?.code : undefined} />}
          {revealed && c.card?.eq && equationDef(c.card.eq.name) && <EquationPanel def={equationDef(c.card.eq.name)!} />}
          {revealed && group?.lesson && <button className="btn small ghost lesson-link" onClick={e => { e.stopPropagation(); setLesson(true); }}><Icon name="book" size={15} /> Read the lesson</button>}
          {revealed && f.source && <a className="code-source" href={REPO_FILE(f.source)} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>See it in the code: <code>{f.source}</code> ↗</a>}
          {revealed && f.link && <a className="code-source" href={f.link} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>Source: {f.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]} ↗</a>}
          {revealed && c.music && <MusicReveal ds={ds} place={c} />}
          {revealed && f.lineup && <ModelLineup lab={f.lineup.lab} model={f.lineup.model} />}
          {revealed && f.lineage && <Lineage steps={f.lineage.steps} label={f.lineage.label} />}
          {!sidePic && revealed && f.picture2 && !f.picture2.prompt && s.pictures && <Picture file={f.picture2.file} caption={f.picture2.caption} single />}
          {revealed && <Related ds={ds} place={c} onOpen={setSheet} />}
          {!sidePic && revealed && s.pictures && f.picture && !f.promptPicture && <Picture {...f.picture} />}
          {revealed && !f.picture && c.flag && c.layer !== 'note' && !f.promptFlag && !f.answerFlag && s.pictures && <div className="mini-flag"><Flag file={c.flag} name={c.name} size={160} /></div>}
          {!revealed && f.mode === 'reveal' && !f.practice && !f.recall && !f.table && <p className="hint">{flipped ? 'Picture where it is, then tap the card to see it on the map' : 'Tap the card to reveal'}<span className="kbd-only"> (or press space)</span></p>}
          {!revealed && f.mode === 'tap' && <div className="tap-hint">
            <p className="hint">Tap the right place on the map{regionIds.length > 1 ? ` — zoomed to ${group?.name}` : ''}</p>
            <button className="btn small" onClick={e => { e.stopPropagation(); dontKnow(); }}>I don't know<kbd className="kbd-only">space</kbd></button>
          </div>}
        </article>

        {revealed && (f.recall || f.table) && recallG !== null && pv && (
          <div className="grades">
            <button className={'grade full g' + recallG} onClick={() => next(recallG)}><b>Next · {RECALL_LABEL[recallG]}</b>{showIntervals && <small>see it again in {pv[recallG]}</small>}<kbd>space</kbd></button>
          </div>
        )}
        {revealed && !((f.recall || f.table) && recallG !== null) && f.mode === 'reveal' && (!quiz || pv) && pv && (!auto || !f.recall || !durs || step >= durs.length - 1) && (
          <div className="grades">
            {([[Rating.Again, 'Again'], [Rating.Hard, 'Hard'], [Rating.Good, 'Good'], [Rating.Easy, 'Easy']] as [Grade, string][]).map(([g, label]) => (
              <button key={g} className={'grade g' + g} onClick={() => next(g)}><b>{label}</b>{showIntervals && <small>{pv[g]}</small>}<kbd>{g === Rating.Good ? '3 · space' : g}</kbd></button>
            ))}
          </div>
        )}

        {revealed && f.mode === 'tap' && (
          <div className="grades">
            {tapResult?.ok
              ? (quiz
                  ? <>
                      <button className="grade g2" onClick={() => next(Rating.Hard)}><b>Hard</b><kbd>2</kbd></button>
                      <button className="grade g3 wide2" onClick={() => next(Rating.Good)}><b>Correct</b><kbd>3 · space</kbd></button>
                      <button className="grade g4" onClick={() => next(Rating.Easy)}><b>Easy</b><kbd>4</kbd></button>
                    </>
                  : <>
                      <button className="grade g2" onClick={() => next(Rating.Hard)}><b>Hard</b><small>{pv?.[Rating.Hard]}</small><kbd>2</kbd></button>
                      <button className="grade g3 wide2" onClick={() => next(Rating.Good)}><b>Correct</b><small>{pv?.[Rating.Good]}</small><kbd>3 · space</kbd></button>
                      <button className="grade g4" onClick={() => next(Rating.Easy)}><b>Easy</b><small>{pv?.[Rating.Easy]}</small><kbd>4</kbd></button>
                    </>)
              : <button className="grade g1 full" onClick={() => next(Rating.Again)}><b>Got it — next</b><small>{quiz ? 'counted as missed' : 'see again soon'}</small><kbd>space</kbd></button>}
          </div>
        )}
      </div>
      {sheet && <PlaceSheet ds={ds} id={sheet} onClose={() => setSheet(null)} />}
      {lesson && group?.lesson && <LessonReader title={group.name} text={group.lesson} secplus={group.secplus} anchors={group.anchors} onClose={() => setLesson(false)} />}
    </div>
  );
}

/** Laptop-sized window (picture beside the card rather than inside it). */
function useWide() {
  const q = '(min-width: 900px) and (min-aspect-ratio: 1/1)';
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const h = () => setWide(m.matches); m.addEventListener('change', h); return () => m.removeEventListener('change', h); }, []);
  return wide;
}

/** The note under an answer. Example sentences ("Example: …", one per meaning) each get their own line, with a speaker
 *  when the card's language has one. */
function CardNote({ note, code }: { note: string; code?: string }) {
  const [lead, ...examples] = note.split(/\s*Example:\s*/);
  return (
    <>
      {lead && <p className="note"><Icon name="info" size={15} /> <Rich before={lead} /></p>}
      {examples.map((x, i) => {
        const m = /^(.*?)\s*\(([^)]*)\)\s*“(.*)”\s*$/.exec(x);
        if (!m) return <p key={i} className="note"><Rich before={x} /></p>;
        return <p key={i} className="note example"><bdi lang={code}>{m[1]}</bdi>{code && <Say text={m[1]} code={code} />}<i>{m[2]}</i><span>“{m[3]}”</span></p>;
      })}
    </>
  );
}
