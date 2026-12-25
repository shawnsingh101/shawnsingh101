import type { Audio, Capital, Chinese, NativeName, Place } from '../types';
import { useProgress } from '../srs';
import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { gurmukhiToDevanagari } from '../gurmukhi';
import { hasPunjabiClip, playPunjabi, stopPunjabi, useClipsReady } from '../punjabiVoice';

const GURMUKHI = /[\u0A00-\u0A7F]/;

// ---- pronunciation ------------------------------------------------------------------
// A real recording from Wikimedia Commons when Wikidata has one in that language,
// otherwise the device's own text-to-speech voice (good on phones, incl. Mandarin tones).
// Languages without a device voice borrow the nearest one: Ancient Greek → Greek, Latin → Italian, Sanskrit → Hindi.
const NEAREST: Record<string, string> = { grc: 'el', la: 'it', sa: 'hi', lzh: 'zh-CN', nn: 'nb', no: 'nb', akk: 'ar' };
const bcp47 = (code?: string) => (!code ? undefined : code === 'zh-hans' || code === 'zh' ? 'zh-CN' : code === 'zh-hant' ? 'zh-TW' : NEAREST[code] ?? code);

// The voice list loads late in some browsers (Chrome returns none on the first call), so it's read once early and
// kept up to date; speaking itself must stay synchronous inside the tap, or iPhones refuse to speak.
let VOICES: SpeechSynthesisVoice[] = [];
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const load = () => { VOICES = speechSynthesis.getVoices(); };
  load(); speechSynthesis.addEventListener?.('voiceschanged', load);
}
function bestVoice(lang: string): SpeechSynthesisVoice | undefined {
  const all = VOICES.length ? VOICES : (VOICES = speechSynthesis.getVoices());
  const match = all.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang.toLowerCase()));
  const pool = match.length ? match : all.filter(v => v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
  // Prefer the device's best voices (Apple "Premium/Enhanced", Google, Microsoft "Natural"/neural) over the basic default.
  // Among voices of the same quality, a woman's voice (the owner's preference): by the usual device voice names.
  const woman = (v: SpeechSynthesisVoice) => (/female|woman|tingting|ting-ting|meijia|mei-jia|sinji|sin-ji|huihui|yaoyao|xiaoxiao|milena|katya|irina|svetlana|ekaterina|samantha|karen|allison|ava\b|susan|zira|hazel|jenny|aria|victoria|google (us english|uk english female|русский|普通话|粤語)/i.test(v.name) ? 2.5 : 0);
  const score = (v: SpeechSynthesisVoice) => woman(v) + (/premium/i.test(v.name) ? 5 : /enhanced|natural|neural/i.test(v.name) ? 4 : /google/i.test(v.name) ? 3 : /siri/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 0.5);
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

/** Whether the device can read this language aloud: false = it has no voice for it, null = its voice list isn't in yet. */
function voiceFor(code: string): boolean | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const found = !!bestVoice(code);
  return found ? true : VOICES.length ? false : null;
}
export function useVoice(code: string): boolean | null {
  const [has, setHas] = useState(() => voiceFor(code));
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const check = () => setHas(voiceFor(code));
    check(); speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => speechSynthesis.removeEventListener?.('voiceschanged', check);
  }, [code]);
  return has;
}

/** Says the text; returns false when the device has no voice that can read it. Punjabi: first a ready-made clip in the
 *  MMS Punjabi voice (src/punjabiVoice.ts). Without one, most devices have no Punjabi voice (none on iPhone, iPad, Mac
 *  or Windows), and asking for one is silent; Gurmukhi is then written in Devanagari (src/gurmukhi.ts) and read by the
 *  Hindi voice, which says Punjabi words only roughly. */
function speak(text: string, code?: string): boolean {
  stopPunjabi();
  if ((code?.split('-')[0] === 'pa' || GURMUKHI.test(text)) && playPunjabi(text)) { if ('speechSynthesis' in window) speechSynthesis.cancel(); return true; }
  if (!('speechSynthesis' in window)) return false;
  let lang = bcp47(code), say = text.replace(/\u0301/g, ''); // a stress mark (кни́га) is for the reader; voices read it badly
  let v = lang ? bestVoice(lang) : undefined;
  if (!v && (lang?.startsWith('pa') || GURMUKHI.test(text))) {
    const hi = bestVoice('hi');
    if (hi) { v = hi; lang = hi.lang; say = gurmukhiToDevanagari(text); }
  }
  // No voice for the language: say nothing rather than read the word in the wrong language (or stay silently stuck).
  if (lang && !v && VOICES.length) return false;
  const u = new SpeechSynthesisUtterance(say);
  if (lang) u.lang = lang;
  if (v) u.voice = v;
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

/** Autoplay reads an answer aloud in the device's English voice. `onEnd` fires when it finishes (or can't speak),
 *  so the next card waits for the voice. Returns false when the device can't speak. */
/** Says a name in its own language (the device voice only), for cards that speak on flipping. Silent if the device has no voice for it. */
export const speakNative = (text: string, code?: string) => speak(text, code);

// Autoplay's reading. Three things used to make "the card waits for the voice" unreliable: (1) cancelling the last card's voice
// fires its end/error event a moment later, which told the new card the voice was done while it was still talking; (2) a
// browser can drop the utterance object before it ends, so no end event ever comes (the card then waits forever or, with
// the old code, was cut off); (3) `cancel()` straight before `speak()` can swallow the new utterance. So: only the newest
// reading may report its end, the utterance is held until it ends, and a timer based on its length is the backstop.
let reading = 0;
let held: SpeechSynthesisUtterance | null = null;
export function speakAnswer(text: string, rate: number, onEnd: () => void): boolean {
  if (!('speechSynthesis' in window) || !text.trim()) return false;
  const v = bestVoice('en-US') ?? bestVoice('en');
  const u = new SpeechSynthesisUtterance(text);
  u.lang = v?.lang ?? 'en-US'; if (v) u.voice = v;
  u.rate = Math.min(2, Math.max(0.8, 0.9 + (rate - 1) * 0.25));
  const me = ++reading;
  let over = false, backstop: ReturnType<typeof setTimeout>;
  const finish = () => { if (over || me !== reading) return; over = true; clearTimeout(backstop); held = null; onEnd(); };
  u.onend = finish;
  u.onerror = e => { if (e.error === 'canceled' || e.error === 'interrupted') return; finish(); }; // a cancel is us stopping it, not it finishing
  held = u;
  // Longest it could plausibly take: about 8 characters a second at normal rate, plus slack. Past that, move on.
  backstop = setTimeout(finish, (text.length / (8 * u.rate)) * 1000 + 6000);
  speechSynthesis.cancel();
  setTimeout(() => { if (me === reading && !over) speechSynthesis.speak(u); }, 60);
  return true;
}
export const stopSpeaking = () => { reading++; held = null; stopPunjabi(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };

function play(urls: string[], fallback: () => void) {
  if (!urls.length) return fallback();
  const a = new window.Audio(urls[0]);
  let done = false;
  const next = () => { if (!done) { done = true; play(urls.slice(1), fallback); } };
  a.addEventListener('error', next);
  a.play().catch(next);
}

export function Say({ text, code, audio, label }: { text: string; code?: string; audio?: Audio; label?: string }) {
  const base = code?.split('-')[0];
  const urls = audio && base ? Object.entries(audio).find(([k]) => k.split('-')[0] === base)?.[1] ?? [] : [];
  const [none, setNone] = useState(false);
  const punjabi = code?.split('-')[0] === 'pa' || GURMUKHI.test(text);
  useClipsReady();
  const title = urls.length ? 'Recording by a native speaker' : punjabi && hasPunjabiClip(text) ? 'Recording of a Sehaj Path reader (Gurbani-AI-sevadaar dataset)' : label ?? 'Device voice';
  return (
    <span className="say-wrap">
      <button className={'say' + (urls.length || (punjabi && hasPunjabiClip(text)) ? ' rec' : '')} aria-label={`Pronounce ${text}`} title={title}
        onClick={e => { e.stopPropagation(); play(urls, () => { if (!speak(text, code)) { setNone(true); setTimeout(() => setNone(false), 3500); } }); }}>
        <Icon name="sound" size={14} />
      </button>
      {none && <span className="say-none" role="status">No voice for this language on this device</span>}
    </span>
  );
}

/** 山西 Shānxī 🔈 */
export function Zh({ zh, audio, className }: { zh?: Chinese | null; audio?: Audio; className?: string }) {
  if (!zh) return null;
  return <span className={'zh ' + (className ?? '')} lang="zh-Hans"><span className="han">{zh.han}</span><span className="py">{zh.pinyin}</span><Say text={zh.han} code="zh" audio={audio} /></span>;
}

/** Deutschland 🔈 · ישראל 🔈 … each in its own script, language on hover. */
export function Natives({ list, audio, max = 3, showLang = false, voice = true }: { list?: NativeName[]; audio?: Audio; max?: number; showLang?: boolean; voice?: boolean }) {
  if (!list?.length) return null;
  return (
    <span className="natives">
      {list.slice(0, max).map(n => (
        <span key={n.name} className="native" title={n.lang}><bdi>{n.name}</bdi>{n.roman && <span className="py">{n.roman}</span>}{showLang && <small>{n.lang}</small>}{voice && <Say text={n.name} code={n.code} audio={audio} />}</span>
      ))}
    </span>
  );
}

/** The local-language line for a place (or one of its capitals). Chinese always shows; other languages follow the setting. */
export function LocalName({ place, capital, showLang, voice = true }: { place: Place; capital?: Capital; showLang?: boolean; voice?: boolean }) {
  const on = useProgress().settings.nativeNames;
  const owner = capital ?? place;
  // Chinese: characters with pinyin; any other languages (a river through China and Laos) follow it.
  const others = owner.zh ? owner.native?.filter(n => !/^zh/.test(n.code ?? '') && n.lang !== 'Chinese') : owner.native;
  const zh = owner.zh ? (voice ? <Zh zh={owner.zh} audio={owner.audio} /> : <span className="zh" lang="zh-Hans"><span className="han">{owner.zh.han}</span><span className="py">{owner.zh.pinyin}</span></span>) : null;
  if (!on) return zh;
  return <>{zh}<Natives list={others} audio={owner.audio} showLang={showLang} voice={voice} /></>;
}
