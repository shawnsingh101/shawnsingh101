// Sound: short effects (Kenney's CC0 packs, public/sfx/), a start-up chime and optional background music.
// The chime and the music are synthesized here, so they cost no downloads.
//
// Phones are picky about web audio:
//  • iOS/Android only let a page start audio from inside a tap, so we create
//    and "unlock" the audio context on the very first tap anywhere (unlockAudio).
//  • iOS treats web audio like a ringtone and mutes it when the silent switch is
//    on. Declaring the audio session as "playback" (Safari 16.4+) makes it behave
//    like a game or video instead, so the in-app toggles are what decide.
let ctx: AudioContext | null = null;
let fx: GainNode | null = null;    // effects bus
let verb: ConvolverNode | null = null;

type AudioSessionNav = Navigator & { audioSession?: { type: string } };

export function unlockAudio() {
  try {
    const nav = navigator as AudioSessionNav;
    if (nav.audioSession) nav.audioSession.type = 'playback';
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state !== 'running') void ctx.resume();
    // Play one silent sample: required by older iOS versions to fully unlock.
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
    void loadSamples();
  } catch { /* audio not available */ }
}
const ac = () => { if (!ctx) unlockAudio(); if (ctx && ctx.state !== 'running') void ctx.resume(); return ctx; }; // iOS suspends it in the background

/** A soft hall: decaying noise as an impulse response. */
function reverb(c: AudioContext) {
  if (verb) return verb;
  const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  verb = c.createConvolver(); verb.buffer = ir;
  const wet = c.createGain(); wet.gain.value = 0.55;
  verb.connect(wet).connect(c.destination);
  return verb;
}

// ---- effects (files) -------------------------------------------------------------------------
// Each kind of sound ("role") has a default and a few alternatives you can try in Settings → Sound lab.
// A sound is a file name: "tap" is public/sfx/tap.mp3, "lab/ui-click3" is public/sfx/lab/ui-click3.mp3.
// UI clicks are played a little lower and through a soft filter, so they sound padded rather than sharp.
export type Role = 'tap' | 'back' | 'toggle' | 'open' | 'flip' | 'deal' | 'shuffle' | 'right' | 'wrong' | 'medal' | 'unlock' | 'select';
interface Voice { file: string; level: number; rate?: number; soft?: boolean }
export const ROLES: { id: Role; name: string; when: string; voice: Voice; options: string[] }[] = [
  { id: 'tap', name: 'Click', when: 'buttons and tabs', voice: { file: 'tap', level: 0.32, rate: 0.85, soft: true }, options: ['lab/ui-click3', 'lab/ui-click1', 'lab/ui-mouseclick1', 'lab/click_001', 'lab/tick_004', 'lab/drop_001', 'lab/pluck_001', 'lab/select_002', 'lab/ui-switch12'] },
  { id: 'back', name: 'Back', when: 'closing and leaving', voice: { file: 'tap', level: 0.3, rate: 0.72, soft: true }, options: ['lab/back_002', 'lab/back_003', 'lab/close_001', 'lab/minimize_007', 'lab/ui-switch13', 'lab/drop_001'] },
  { id: 'toggle', name: 'Toggle', when: 'switches in Settings', voice: { file: 'toggle', level: 0.32, rate: 0.9, soft: true }, options: ['lab/toggle_001', 'lab/toggle_003', 'lab/toggle_004', 'lab/ui-switch7', 'lab/ui-switch22'] },
  { id: 'open', name: 'Open', when: 'opening a panel', voice: { file: 'open', level: 0.3, soft: true }, options: ['lab/open_002', 'lab/maximize_001', 'lab/question_001'] },
  { id: 'flip', name: 'Flip', when: 'turning a card over', voice: { file: 'flip', level: 0.7 }, options: ['lab/cardSlide2', 'lab/cardSlide3', 'lab/cardSlide5', 'lab/cardFan1'] },
  { id: 'deal', name: 'Next card', when: 'the next card lands', voice: { file: 'deal', level: 0.55 }, options: ['lab/cardPlace2', 'lab/cardSlide5', 'lab/chipsStack1'] },
  { id: 'shuffle', name: 'Shuffle', when: 'a session starts', voice: { file: 'shuffle', level: 0.6 }, options: ['lab/cardFan1', 'lab/cardOpenPackage1'] },
  { id: 'right', name: 'Right', when: 'a right map answer', voice: { file: 'right', level: 0.45 }, options: ['lab/confirmation_003', 'lab/glass_002', 'lab/maximize_002', 'lab/pluck_002'] },
  { id: 'wrong', name: 'Wrong', when: 'a missed map answer', voice: { file: 'wrong', level: 0.4 }, options: ['lab/error_002', 'lab/error_004', 'lab/bong_001'] },
  { id: 'medal', name: 'Medal', when: 'a quiz at 90% or more', voice: { file: 'medal', level: 0.5 }, options: ['lab/confirmation_004', 'lab/glass_004', 'lab/maximize_003'] },
  { id: 'select', name: 'Select', when: 'picking an element on the periodic table', voice: { file: 'lab/select_001', level: 0.45 }, options: ['lab/select_002', 'lab/click_001', 'lab/drop_001', 'lab/tick_004', 'lab/pluck_001'] },
  { id: 'unlock', name: 'Unlock', when: 'starting a skill, finishing a quiz', voice: { file: 'unlock', level: 0.45 }, options: ['lab/maximize_003', 'lab/confirmation_003', 'lab/open_002'] },
];
let chosen: Partial<Record<Role, string>> = {};
/** The sounds picked in the Sound lab (kept in settings). */
export function setChosenSounds(c: Partial<Record<Role, string>> | undefined) { chosen = c ?? {}; }

const buffers = new Map<string, AudioBuffer>();
const loads = new Map<string, Promise<AudioBuffer | null>>();
function load(file: string) {
  const c = ctx;
  if (!c) return Promise.resolve(null);
  if (!loads.has(file)) loads.set(file, fetch(`sfx/${file}.mp3`).then(r => r.arrayBuffer())
    .then(b => new Promise<AudioBuffer>((ok, no) => c.decodeAudioData(b, ok, no))).then(buf => { buffers.set(file, buf); return buf; }).catch(() => null));
  return loads.get(file)!;
}
function loadSamples() { return Promise.all(ROLES.map(r => load(chosen[r.id] ?? r.voice.file))).then(() => {}); }

function sound(file: string, v: Pick<Voice, 'level' | 'rate' | 'soft'>, waitForIt = false) {
  const c = ac(); if (!c) return;
  const buf = buffers.get(file);
  if (!buf) { void load(file).then(b => { if (b && waitForIt) sound(file, v); }); return; } // first time: still loading
  fx ??= (() => { const g = c.createGain(); g.gain.value = 0.9; g.connect(c.destination); return g; })();
  const s = c.createBufferSource(), g = c.createGain();
  s.buffer = buf; s.playbackRate.value = v.rate ?? 1; g.gain.value = v.level;
  let node: AudioNode = s;
  if (v.soft) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5; node = s.connect(lp); }
  node.connect(g).connect(fx); s.start();
}
function play(role: Role, pitch = 1) {
  const r = ROLES.find(x => x.id === role)!;
  const pick = chosen[role];
  const v = pick ? { level: r.voice.level, soft: r.voice.soft } : r.voice;
  sound(pick ?? r.voice.file, pitch === 1 ? v : { ...v, rate: pitch });
}
/** Sound lab: play a candidate for a role (the default when `file` is null), loading it first if needed. */
export function preview(role: Role, file: string | null) {
  const r = ROLES.find(x => x.id === role)!;
  sound(file ?? r.voice.file, file ? { level: r.voice.level, soft: r.voice.soft } : r.voice, true);
}

export const sounds = {
  tap: () => play('tap'), toggle: () => play('toggle'), open: () => play('open'), back: () => play('back'),
  right: () => play('right'), wrong: () => play('wrong'),
  flip: () => play('flip'), deal: () => play('deal'), shuffle: () => play('shuffle'),
  medal: () => play('medal'), level: () => play('unlock'),
  // Letting go of a pick is the same click, lower.
  select: () => play('select'), unselect: () => play('select', 0.72),
  startup,
};

// ---- the start-up chime --------------------------------------------------------------------------
// A deep swell that blooms into a bright chord, then a sparkle of bells: about four seconds, made from scratch.
function startup() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.05, out = c.createGain(), hall = reverb(c);
  out.gain.value = 0.9; out.connect(c.destination); out.connect(hall);
  // 1. a low swell
  const sub = c.createOscillator(), sg = c.createGain();
  sub.frequency.setValueAtTime(49, t); sub.frequency.exponentialRampToValueAtTime(73.4, t + 1.4);
  sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.32, t + 1.1); sg.gain.exponentialRampToValueAtTime(0.0001, t + 4);
  sub.connect(sg).connect(out); sub.start(t); sub.stop(t + 4.1);
  // 2. a warm chord opening up (D, A, F♯, E: Dadd9), slightly detuned pairs through a sweeping filter
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(260, t + 0.3); lp.frequency.exponentialRampToValueAtTime(3200, t + 1.9); lp.frequency.exponentialRampToValueAtTime(900, t + 4.2);
  const pg = c.createGain(); pg.gain.setValueAtTime(0.0001, t + 0.3); pg.gain.exponentialRampToValueAtTime(0.09, t + 1.6); pg.gain.exponentialRampToValueAtTime(0.0001, t + 4.6);
  lp.connect(pg).connect(out);
  for (const f of [146.8, 220, 369.99, 659.3]) for (const d of [-6, 6]) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d;
    o.connect(lp); o.start(t + 0.3); o.stop(t + 4.7);
  }
  // 3. bells rising on top
  [880, 1174.7, 1480, 1760, 2349.3].forEach((f, i) => {
    const at = t + 1.25 + i * 0.11;
    for (const [mult, lvl] of [[1, 0.06], [2.01, 0.015]] as const) {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * mult;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(lvl, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.8);
      o.connect(g).connect(out); o.start(at); o.stop(at + 1.9);
    }
  });
}

// ---- background music (optional, off by default) ---------------------------------------------------
// Slow, quiet chords with the odd bell, generated as it plays: it never loops the same way twice.
let music: { stop: () => void } | null = null;
const CHORDS = [[146.8, 220, 277.2, 329.6, 440], [123.5, 185, 246.9, 293.7, 370], [98, 146.8, 196, 246.9, 370], [110, 164.8, 220, 277.2, 329.6]]; // Dmaj9 · Bm9 · Gmaj9 · A
const BELLS = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5];
// Folk-style music for the language and poetry lessons: not a recording and not one song, but a plucked-string piece
// composed as it plays from the scales those traditions use, so it never repeats exactly and loops forever without a
// seam or a file. Russian: balalaika-like tremolo over a guitar-like bass, in A minor. Chinese: a guzheng-like pluck
// with ringing runs, on the pentatonic scale. Anything else keeps the calm music.
type Style = 'calm' | 'russian' | 'chinese' | 'prehistory' | 'ancient' | 'medieval' | 'maqam' | 'african' | 'american';
export type MusicStyle = Style;
let style: Style = 'calm';
/** Switch the music's character (while studying Russian or Chinese); restarts it only if it is playing. */
export function setMusicStyle(s: Style) { if (s === style) return; style = s; if (music) { stopMusic(); startMusic(); } }
const FOLK = {
  russian: { // A minor, with the raised seventh (G#) that leads back home
    scale: [220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 415.3, 440, 493.9, 523.3, 587.3, 659.3],
    beat: 0.6, home: [0, 4, 8],
    bass: [[110, 164.8], [146.8, 220], [164.8, 207.7], [110, 164.8]], // Am · Dm · E · Am
  },
  chinese: { // D pentatonic (D E F# A B), two and a half octaves
    scale: [146.8, 164.8, 185, 220, 246.9, 293.7, 329.6, 370, 440, 493.9, 587.3, 659.3, 740, 880],
    beat: 0.75, home: [0, 5, 8],
    bass: [[73.4, 110], [73.4, 110], [110, 146.8], [73.4, 110]],
  },
  // History's shelves, each as a pastiche in the right scale (made as it plays, never a recording).
  prehistory: { // a sparse bone-flute line over slow low thumps, on a minor pentatonic
    scale: [110, 130.8, 146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3], beat: 0.9, home: [0, 3, 5], wave: 'sine', ring: 3.2, thump: true,
    bass: [[55, 82.4], [55, 82.4], [65.4, 98], [55, 82.4]],
  },
  ancient: { // a lyre in D Phrygian (the flat second gives the old, bare sound)
    scale: [146.8, 155.6, 174.6, 196, 220, 233.1, 261.6, 293.7, 311.1, 349.2, 392, 440, 466.2], beat: 0.7, home: [0, 4, 7], ring: 1.8,
    bass: [[73.4, 110], [73.4, 110], [87.3, 130.8], [73.4, 110]],
  },
  medieval: { // a lute in D Dorian, steady and plain
    scale: [146.8, 164.8, 174.6, 196, 220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9], beat: 0.55, home: [0, 4, 7], ring: 1.2,
    bass: [[73.4, 110], [98, 146.8], [87.3, 130.8], [73.4, 110]],
  },
  maqam: { // an oud in maqam hijaz: the augmented second (Eb to F#) is its sound
    scale: [146.8, 155.6, 185, 196, 220, 233.1, 293.7, 311.1, 370, 392, 440, 466.2, 587.3], beat: 0.65, home: [0, 3, 7], ring: 1.6, drone: true,
    bass: [[73.4, 110], [73.4, 110], [73.4, 110], [73.4, 110]],
  },
  african: { // a kalimba-like thumb piano: bright, short, in a major pentatonic, with a quick pulse
    scale: [196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784], beat: 0.4, home: [0, 3, 5], ring: 1.1, bright: true,
    bass: [[98, 147], [110, 165], [98, 147], [73.4, 110]],
  },
  american: { // an open-air flute-and-guitar feel on a major pentatonic (C D E G A), unhurried
    scale: [130.8, 146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], beat: 0.8, home: [0, 3, 5], wave: 'sine', ring: 2.4,
    bass: [[65.4, 98], [98, 130.8], [110, 164.8], [65.4, 98]],
  },
} as const;
type FolkDef = { scale: readonly number[]; beat: number; home: readonly number[]; bass: readonly (readonly number[])[]; wave?: 'sine'; ring?: number; thump?: boolean; drone?: boolean; bright?: boolean };
function startFolk(c: AudioContext, bus: GainNode, lp: BiquadFilterNode, kind: Exclude<Style, 'calm'>) {
  const F: FolkDef = FOLK[kind], rus = kind === 'russian', pent = kind === 'chinese', ring = F.ring ?? (rus ? 0.5 : 2.6);
  let alive = true, timer: ReturnType<typeof setTimeout>, pos: number = F.home[1], bar = 0;
  const pluck = (f: number, at: number, level: number, ring: number, bend = false, rich = true) => {
    for (const [mult, lvl, type] of ([[1, 1, 'triangle'], [2.003, 0.25, 'sine'], [3.01, 0.08, 'sine']] as const).slice(0, rich ? 3 : 2)) {
      const o = c.createOscillator(), g = c.createGain(); o.type = F.wave ?? type; o.frequency.setValueAtTime(f * mult * (F.bright ? 2 : 1) * (bend ? 0.985 : 1), at);
      if (bend) o.frequency.exponentialRampToValueAtTime(f * mult, at + 0.08);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(level * lvl, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + ring);
      o.connect(g).connect(lp); o.start(at); o.stop(at + ring + 0.05);
    }
  };
  // A held note: the balalaika repeats it quickly (a tremolo); the guzheng lets it ring.
  const note = (f: number, at: number, len: number) => {
    if (rus && len > 0.45) { for (let t = 0, v = 0.045; t < len; t += 0.11, v *= 0.94) pluck(f, at + t, v, 0.4, false, false); }
    else pluck(f, at, rus ? 0.05 : 0.06, ring, pent && Math.random() < 0.3);
  };
  const phrase = () => {
    if (!alive) return;
    const sc = F.scale, beat = F.beat; let t = c.currentTime + 0.1; const start = t;
    const bass = F.bass[bar++ % 4];
    // melody: a walk along the scale that favors steps, ends long on a home note
    const n = 7 + Math.floor(Math.random() * 3);
    if (pent && Math.random() < 0.5) { for (let k = 0; k < 6; k++) pluck(sc[Math.max(0, pos - 5 + k)], t + k * 0.11, 0.035, 2.2); t += 0.9; } // a run up the strings
    for (let k = 0; k < n; k++) {
      const last = k === n - 1;
      if (last) pos = F.home[Math.floor(Math.random() * 3)];
      else { const r = Math.random(), step = r < 0.5 ? (Math.random() < 0.5 ? 1 : -1) : r < 0.8 ? (Math.random() < 0.5 ? 2 : -2) : (Math.random() < 0.5 ? 3 : -3); pos = Math.min(sc.length - 1, Math.max(1, pos + step)); }
      const len = last ? beat * 3 : beat * [0.5, 0.5, 1, 1, 1, 1.5][Math.floor(Math.random() * 6)];
      note(sc[pos], t, len); t += len;
    }
    // accompaniment: Russian guitar-like bass on the beat, Chinese a soft low note per phrase
    if (rus) for (let at = start; at < t; at += beat * 2) { pluck(bass[0], at, 0.05, 1.2); pluck(bass[1], at + beat, 0.035, 0.9); }
    else { pluck(bass[0], start, 0.05, 4); pluck(bass[1], start + beat * 2, 0.03, 4); }
    if (F.thump) for (let at = start; at < t; at += beat * 2) pluck(55, at, 0.07, 0.5, true, false); // slow low drum-like thumps
    if (F.drone) pluck(bass[0], start + beat, 0.03, 5, false, false);
    timer = setTimeout(phrase, Math.max(500, (t - c.currentTime + 1.2 + Math.random() * 1.5) * 1000));
  };
  phrase();
  return () => { alive = false; clearTimeout(timer); };
}
export function startMusic() {
  const c = ac(); if (!c || music) return;
  const bus = c.createGain(); bus.gain.setValueAtTime(0.0001, c.currentTime); bus.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 3);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
  lp.connect(bus); bus.connect(c.destination); bus.connect(reverb(c));
  const vis0 = () => { if (document.hidden) void c.suspend(); else void c.resume(); };
  if (style !== 'calm') {
    const stopTune = startFolk(c, bus, lp, style);
    document.addEventListener('visibilitychange', vis0);
    music = { stop: () => {
      stopTune(); document.removeEventListener('visibilitychange', vis0);
      bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setValueAtTime(bus.gain.value, c.currentTime); bus.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2);
      setTimeout(() => bus.disconnect(), 1500);
    } };
    return;
  }
  let i = 0, alive = true;
  const chord = () => {
    if (!alive) return;
    const t = c.currentTime + 0.05, len = 9;
    for (const f of CHORDS[i++ % CHORDS.length]) for (const type of ['triangle', 'sine'] as const) {
      const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 10;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.022, t + 3); g.gain.setValueAtTime(0.022, t + len - 3); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 2);
      o.connect(g).connect(lp); o.start(t); o.stop(t + len + 2.1);
    }
    for (let k = 0; k < 2; k++) if (Math.random() < 0.7) {
      const at = t + 1.5 + Math.random() * 6, o = c.createOscillator(), g = c.createGain();
      o.frequency.value = BELLS[Math.floor(Math.random() * BELLS.length)];
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.018, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.5);
      o.connect(g).connect(bus); o.start(at); o.stop(at + 2.6);
    }
  };
  chord();
  const timer = setInterval(chord, 8000);
  // Quiet while the app is in the background.
  const vis = () => { if (document.hidden) void c.suspend(); else void c.resume(); };
  document.addEventListener('visibilitychange', vis);
  music = { stop: () => {
    alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', vis);
    bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setValueAtTime(bus.gain.value, c.currentTime); bus.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2);
    setTimeout(() => bus.disconnect(), 1500);
  } };
}
export function stopMusic() { music?.stop(); music = null; }
