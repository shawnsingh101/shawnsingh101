// Time spent on Hindi, by kind, in seconds per day (Progress.days[date].hi, so it travels in backups).
// Time counts only while a Hindi activity is on screen, the app is in front and you have touched it recently.
import { useEffect } from 'react';
import { today, update } from './srs';

export type TimeKind = 'cards' | 'listen' | 'speak' | 'other';
const TICK = 5;

export function addTime(kind: TimeKind, seconds: number) {
  update(p => {
    const day = (p.days[today()] ??= { reviews: 0, fresh: 0, correct: 0 });
    (day.hi ??= {})[kind] = Math.max(0, (day.hi[kind] ?? 0) + seconds);
  });
}

/** `idle`: how long without a touch or key before it stops counting (Infinity while cards play by themselves). */
export function useStudyTime(kind: TimeKind | null, idle = 90) {
  useEffect(() => {
    if (!kind) return;
    let touched = Date.now();
    const touch = () => { touched = Date.now(); };
    const events = ['pointerdown', 'keydown'] as const;
    events.forEach(e => window.addEventListener(e, touch, true));
    const timer = window.setInterval(() => { if (!document.hidden && Date.now() - touched < idle * 1000) addTime(kind, TICK); }, TICK * 1000);
    return () => { window.clearInterval(timer); events.forEach(e => window.removeEventListener(e, touch, true)); };
  }, [kind, idle]);
}
