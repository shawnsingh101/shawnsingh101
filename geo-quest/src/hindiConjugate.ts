// Builds a Hindi verb's reference guide from its infinitive, so a new verb needs no hand-written tables. Rules for the
// regular pattern plus the few irregular verbs (करना, जाना, देना, लेना, पीना). होना has its own tables (hindiVerbs.ts).
import type { Form, Job } from './hindiVerbs';

export interface Shape {
  hi: string; roman: string;
  ne?: boolean;            // takes ने in the finished past
  kind?: 'felt' | 'can';   // felt: मुझे … मिला, agreeing with the thing; can: सकना, shown after another verb
  romanV?: string;         // the roman stem before a vowel when it drops an a (samajh → samjh)
}

type Four<T> = [T, T, T, T];
type Pair = [hi: string, roman: string];
// finished forms: masculine one, feminine one, masculine many, feminine many
const DONE: Record<string, Four<Pair>> = {
  कर: [['किया', 'kiyaa'], ['की', 'kee'], ['किए', 'kie'], ['कीं', 'keen']],
  जा: [['गया', 'gayaa'], ['गई', 'gaee'], ['गए', 'gae'], ['गईं', 'gaeen']],
  दे: [['दिया', 'diyaa'], ['दी', 'dee'], ['दिए', 'die'], ['दीं', 'deen']],
  ले: [['लिया', 'liyaa'], ['ली', 'lee'], ['लिए', 'lie'], ['लीं', 'leen']],
  पी: [['पिया', 'piyaa'], ['पी', 'pee'], ['पिए', 'pie'], ['पीं', 'peen']],
};
// stems of the “might” and future forms: मैं, यह/वह, तुम, आप
const AHEAD: Record<string, Four<Pair>> = {
  दे: [['दूँ', 'doon'], ['दे', 'de'], ['दो', 'do'], ['दें', 'den']],
  ले: [['लूँ', 'loon'], ['ले', 'le'], ['लो', 'lo'], ['लें', 'len']],
  पी: [['पिऊँ', 'piyoon'], ['पिए', 'piye'], ['पियो', 'piyo'], ['पिएँ', 'piyen']],
};
const ASK: Record<string, [Pair, Pair]> = { // तुम, आप
  कर: [['करो', 'karo'], ['कीजिए', 'keejiye']], दे: [['दो', 'do'], ['दीजिए', 'deejiye']],
  ले: [['लो', 'lo'], ['लीजिए', 'leejiye']], पी: [['पियो', 'piyo'], ['पीजिए', 'peejiye']],
};

export function conjugate(v: Shape): Job[] {
  const stem = v.hi.replace(/ना$/, ''), r = v.roman.replace(/naa$/, ''), rv = v.romanV ?? r;
  const vowel = /[\u0904-\u0914\u093e-\u094c]$/.test(stem);
  const add = (matra: string, full: string, roman: string): Pair => [stem + (vowel ? full : matra), (vowel ? r : rv) + roman];
  const done = DONE[stem] ?? (vowel
    ? [add('', 'या', 'yaa'), add('', 'ई', 'ee'), add('', 'ए', 'e'), add('', 'ईं', 'een')]
    : [add('ा', '', 'aa'), add('ी', '', 'ee'), add('े', '', 'e'), add('ीं', '', 'een')]);
  const ahead = AHEAD[stem] ?? [add('ूँ', 'ऊँ', 'oon'), add('े', 'ए', 'e'), add('ो', 'ओ', 'o'), add('ें', 'एँ', 'en')];
  const ask = ASK[stem] ?? [add('ो', 'ओ', 'o'), add('िए', 'इए', 'iye')];
  const ta: Pair = [stem + 'ता', r + 'taa'], ti: Pair = [stem + 'ती', r + 'tee'], te: Pair = [stem + 'ते', r + 'te'];

  const pre = v.kind === 'can' ? ['बोल ', 'bol '] : ['', ''];
  const f = (who: string, p: Pair, hi = '', roman = ''): Form => [who, pre[0] + p[0] + hi, pre[1] + p[1] + roman];
  const job = (id: string, name: string, use: string, forms: Form[]): Job => ({ id, name, use, forms, questions: [] });

  if (v.kind === 'felt') return [
    job('habit', 'Generally', 'It comes to you: say मुझे, हमें, आपको or उसे, and the verb agrees with the thing.', [f('मुझे … (masculine thing)', ta, ' है', ' hai'), f('मुझे … (feminine thing)', ti, ' है', ' hai'), f('मुझे … (many)', te, ' हैं', ' hain')]),
    job('now', 'Happening now', 'In progress.', [[`Masculine thing`, `${stem} रहा है`, `${r} rahaa hai`], [`Feminine thing`, `${stem} रही है`, `${r} rahee hai`], [`Many`, `${stem} रहे हैं`, `${r} rahe hain`]]),
    job('past', 'Did happen', 'Finished. No ने.', [f('Masculine thing', done[0]), f('Feminine thing', done[1]), f('Many, masculine', done[2]), f('Many, feminine', done[3])]),
    job('future', 'Will', 'Ahead.', [f('Masculine thing', ahead[1], 'गा', 'gaa'), f('Feminine thing', ahead[1], 'गी', 'gee'), f('Many', ahead[3], 'गे', 'ge')]),
    job('might', 'Might', 'After शायद (maybe) or अगर (if).', [f('One thing', ahead[1]), f('Many', ahead[3])]),
    job('have', 'Has happened', 'Finished, and it still matters.', [f('Masculine thing', done[0], ' है', ' hai'), f('Feminine thing', done[1], ' है', ' hai'), f('Before then', done[0], ' था', ' thaa')]),
  ];

  const jobs = [
    job('habit', 'Do regularly', 'Habits and general truths. A woman says ती.', [f('मैं (I, a man)', ta, ' हूँ', ' hoon'), f('यह, वह (he, it)', ta, ' है', ' hai'), f('She', ti, ' है', ' hai'), f('तुम', te, ' हो', ' ho'), f('आप, हम, वे', te, ' हैं', ' hain')]),
    job('now', 'Doing right now', 'In progress.', [['मैं', `${pre[0]}${stem} रहा हूँ`, `${pre[1]}${r} rahaa hoon`], ['यह, वह', `${pre[0]}${stem} रहा है`, `${pre[1]}${r} rahaa hai`], ['She', `${pre[0]}${stem} रही है`, `${pre[1]}${r} rahee hai`], ['आप, हम, वे', `${pre[0]}${stem} रहे हैं`, `${pre[1]}${r} rahe hain`]]),
    v.ne
      ? job('past', 'Did', 'Finished. The doer takes ने (मैंने, उसने, हमने) and the verb agrees with the thing, not the doer.', [f('Thing masculine: मैंने …', done[0]), f('Thing feminine: मैंने …', done[1]), f('Many, masculine', done[2]), f('Many, feminine', done[3])])
      : job('past', 'Did', 'Finished. No ने; the verb agrees with the doer.', [f('He, or I (a man)', done[0]), f('She', done[1]), f('They, we, आप', done[2]), f('Women, respectful', done[3])]),
    job('usedto', 'Used to', 'A habit in the past.', [f('One, masculine', ta, ' था', ' thaa'), f('One, feminine', ti, ' थी', ' thee'), f('Many, respectful', te, ' थे', ' the')]),
    job('future', 'Will', 'A woman says गी.', [f('मैं', ahead[0], 'गा', 'gaa'), f('यह, वह', ahead[1], 'गा', 'gaa'), f('तुम', ahead[2], 'गे', 'ge'), f('आप, हम, वे', ahead[3], 'गे', 'ge')]),
    job('might', 'Might, or shall I', 'After शायद or अगर, and for offers.', [f('मैं', ahead[0]), f('यह, वह', ahead[1]), f('तुम', ahead[2]), f('आप, हम, वे', ahead[3])]),
    job('have', 'Have done', v.ne ? 'With ने; agrees with the thing.' : 'Agrees with the doer.', v.ne
      ? [f('मैंने … (masculine thing)', done[0], ' है', ' hai'), f('मैंने … (feminine thing)', done[1], ' है', ' hai'), f('had done', done[0], ' था', ' thaa')]
      : [f('मैं (a man)', done[0], ' हूँ', ' hoon'), f('She', done[1], ' है', ' hai'), f('had done', done[0], ' था', ' thaa')]),
  ];
  if (v.kind === 'can') return jobs.filter(j => j.id !== 'now' && j.id !== 'might');
  if (stem === 'चाह') return jobs; // no commands, and “want to want” helps nobody
  return [...jobs,
    job('ask', 'Ask or tell someone', 'आप is the polite one.', [f('तुम (casual)', ask[0]), f('आप (polite)', ask[1])]),
    job('should', 'Should, want to, have to', 'The infinitive plus a helper.', [['Should', `${v.hi} चाहिए`, `${v.roman} chaahiye`], ['I want to', `${v.hi} चाहता हूँ`, `${v.roman} chaahtaa hoon`], ['I have to', `मुझे ${v.hi} है`, `mujhe ${v.roman} hai`]]),
    job('can', 'Can', 'Stem plus सकना.', [['I can', `${stem} सकता हूँ`, `${r} saktaa hoon`], ['आप can', `${stem} सकते हैं`, `${r} sakte hain`]]),
  ];
}
