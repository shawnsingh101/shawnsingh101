// Autoplay: cards that run on their own (a timer on the question, a flip, a timer on the answer, the next card), for
// when you want to listen and watch rather than tap. How long each step lasts comes from one rule, used both to run the
// cards and to add up "about 24 minutes" before you start. Nothing you don't press is graded; what you press counts as in Study.
import { face, cardsForNode, kindApplies, type CardRef, type CardFace } from './cards';
import { isUnlocked, skipped, State, type Progress, type Settings } from './srs';
import type { Dataset } from './types';

export const SPEED_MIN = 0.5, SPEED_MAX = 4.5;
const WORD = 0.22;                       // extra seconds per word read on each side of the card
const words = (s: string | null | undefined) => (s ? s.replace(/\{\{|\}\}/g, ' ').split(/\s+/).filter(Boolean).length : 0);

/** Seconds spent on each step of a card, before the speed multiplier: [question, answer] or, for a parts card,
 *  [cues, part 1, part 2, …, time to press a button]. The answer step is also the time you have to press a grade. */
export function autoSteps(f: CardFace, s: Pick<Settings, 'autoFront' | 'autoBack'>): number[] {
  const cap = (x: number) => Math.min(x, 40);
  const front = s.autoFront + WORD * Math.min(words(f.pre) + words(f.post) + words(f.blank), 60);
  if (f.recall) {
    const parts = f.recall.steps.map(st => 1.6 + WORD * words(st.answer) + (st.cue ? WORD * words(st.cue) * 0.5 : 0));
    return [cap(front), ...parts.map(cap), Math.max(2.5, s.autoBack * 0.6)];
  }
  // Things drawn on the back take longer to take in.
  const extra = (f.picture ? 1.5 : 0) + (f.map !== 'none' ? 2 : 0) + (f.lineup ? 4 : 0) + (f.lineage ? 2 : 0) + (f.table || f.strata || f.budget || f.form1040 ? 3 : 0)
    + (f.code && /^(flow|stack|org|graph|derive)$/.test(f.code.lang) ? 3 : 0) + (f.members ? 2 : 0);
  const back = s.autoBack + extra + WORD * Math.min(words(f.answer) + words(f.note) + (f.asOf ? 0 : 0), 80);
  return [cap(front), cap(back)];
}

const cache = new Map<string, number[]>();
/** The seconds for each step of one card at the current settings (remembered per card and base times). */
export function stepsFor(ref: CardRef, s: Settings): number[] {
  const k = `${ref.id}|${s.autoFront}|${s.autoBack}`;
  let v = cache.get(k);
  if (!v) { v = autoSteps(face(ref), s); if (cache.size > 6000) cache.clear(); cache.set(k, v); }
  return v;
}
export const cardSeconds = (ref: CardRef, s: Settings) => stepsFor(ref, s).reduce((a, b) => a + b, 0) / s.autoSpeed;

/** Seconds for a list of cards; a long list is sampled and scaled, so choosing a whole subject doesn't stall the page. */
export function totalSeconds(refs: CardRef[], s: Settings, sample = 250): number {
  if (!refs.length) return 0;
  if (refs.length <= sample) return refs.reduce((a, r) => a + cardSeconds(r, s), 0);
  const step = refs.length / sample; let t = 0;
  for (let i = 0; i < sample; i++) t += cardSeconds(refs[Math.floor(i * step)], s);
  return (t / sample) * refs.length;
}

/** "about 24 min" · "about 1 h 10 min" · "under a minute". */
export function niceDuration(sec: number): string {
  const m = Math.round(sec / 60);
  if (sec < 45) return 'under a minute';
  if (m < 60) return `about ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `about ${h} h${r ? ` ${r} min` : ''}`;
}

/** Every card in the chosen decks that can play on its own, in the deck's order (or mixed): practice cards need your hands, so they sit out. */
export function autoCards(ds: Dataset, p: Progress, nodes: string[] | undefined, shuffle: boolean): CardRef[] {
  const seen = new Set<string>(); const out: CardRef[] = [];
  const decks = nodes ?? p.active;
  for (const n of decks) {
    if (!isUnlocked(ds, p, n)) continue;
    for (const r of cardsForNode(ds, n)) if (!seen.has(r.id)) { seen.add(r.id); out.push(r); }
  }
  return playable(p, out, shuffle);
}
/** Keep what can play on its own; optionally mix (a copy: the order of the input is left alone). */
export function playable(p: Progress, refs: CardRef[], shuffle: boolean): CardRef[] {
  const ok = refs.filter(r => !skipped(p, r.kind) && kindApplies(r.kind, r.country) && !face(r).practice);
  if (!shuffle) return ok;
  const a = [...ok];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const isNewCard = (p: Progress, ref: CardRef) => { const r = p.cards[ref.id]; return !r || r.c.state === State.New; };

/** "24 min" · "1 h 10 min" · "<1 min": short enough to sit on a button. */
export function shortDuration(sec: number): string {
  const m = Math.round(sec / 60);
  if (sec < 45) return '<1 min';
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
}
