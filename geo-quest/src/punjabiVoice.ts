import { useEffect, useState } from 'react';

// Punjabi voice: real recordings of Gurbani lines (public/voice/pa/, made by scripts/gurbani-audio.py from the Sehaj Path dataset
// of Gurbani-AI-sevadaar, CC BY-NC-SA 4.0). Devices rarely have a Punjabi voice (none on iPhone, Mac or Windows), so the speaker
// button plays a recording when there is one and only then falls back to the device's Hindi voice. The list of clips is fetched once, quietly, the first time
// Punjabi is on screen, so tapping a speaker can play at once (a phone only lets sound start inside the tap itself).
const GURMUKHI = /[\u0A00-\u0A7F]/;

/** What a clip is filed under: no verse marks (॥), numbers or punctuation, one space between words. Must match `key()` in scripts/gurbani-audio.py (and gen-punjabi-voice.py). */
export const punjabiKey = (text: string) =>
  text.normalize('NFC').replace(/[॥।੦-੯0-9;,.:?!"“”‘’()[\]]/g, ' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

let index: Record<string, string> | null = null;
const waiting = new Set<() => void>();
let loading = false;
let current: HTMLAudioElement | null = null;

/** Starts fetching the clip list (once). Safe to call often. */
export function warmPunjabiVoice() {
  if (index || loading || typeof fetch === 'undefined') return;
  loading = true;
  fetch('voice/pa/index.json').then(r => (r.ok ? r.json() : {})).then(j => { index = j; }).catch(() => { index = {}; }).finally(() => { loading = false; waiting.forEach(f => f()); });
}

export const hasPunjabiClip = (text: string) => !!index && GURMUKHI.test(text) && !!index[punjabiKey(text)];

/** Plays the clip for this text; false when there is none (or the list has not arrived yet), so the caller can use another voice. */
export function playPunjabi(text: string, rate = 1, onEnd?: () => void): boolean {
  if (!GURMUKHI.test(text)) return false;
  warmPunjabiVoice();
  const file = index?.[punjabiKey(text)];
  if (!file) return false;
  current?.pause();
  const a = new window.Audio(`voice/pa/${file}`);
  a.playbackRate = rate;
  a.addEventListener('ended', () => onEnd?.());
  a.addEventListener('error', () => onEnd?.());
  current = a;
  a.play().catch(() => onEnd?.());
  return true;
}

export const stopPunjabi = () => { current?.pause(); current = null; };

/** True once the clip list has arrived, so a label can say "recording" only when there is one. */
export function useClipsReady() {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump(n => n + 1); waiting.add(f); warmPunjabiVoice(); return () => { waiting.delete(f); }; }, []);
  return !!index;
}
