// Note decks: plain Markdown files in geo-quest/decks/, one deck per file. See decks/README.md for the format.
// Each card becomes a small "item" (layer 'note') so it schedules, quizzes and shows progress like a place does.
import type { Place } from './types';
import type { IconName } from './components/Icons';
import { GROUPS, SECTIONS, claimSection } from './cards';
import { epochDeck, geotimeDeck } from './geotime';
import { BUDGET_CARDS, budgetDeck } from './budget';
import { FORM_CARDS, cardId } from './form1040';
import { chapterName, objectiveName } from './secplus';
import { bureauOf, bureauAnswer } from './bureaus';
import { membership, memberCount } from './memberships';
import { parseHand, answerFor } from './blackjack';
import { lookup as granthPlace } from './sggs';
import { parseTable, BY_SYMBOL, type TableQ } from './elements';

export interface NoteCard {
  pre: string; answer: string; post: string;  // cloze: "pre [answer] post"; front/back: pre = front, answer = back
  front: boolean;                              // a front :: back card (answer shown under the question)
  pictureFirst?: boolean;
  hint?: string;                               // what the blank says before you flip: {{Milan|what city?}} → "what city?"
  parts?: (string | { answer: string; hint?: string })[]; // a grouped cloze ({{c1::…}}): the sentence with several blanks
  listen?: string;                             // "[listen] नमस्ते :: Hello": the first part is only spoken until the flip; you answer with the meaning
  strata?: string;                             // "[strata: Phanerozoic]": a geologic time card showing the unit's blocks (src/geotime.ts)
  table?: TableQ;                              // "[table: He Ne Ar]": answered by selecting elements on the periodic table (src/elements.ts)
  budget?: string;                             // "[budget: spending]": the federal budget as blocks, names blank (src/budget.ts)
  form1040?: string;                           // "[1040: 11a]": a line of Form 1040 with the example household's numbers, its name blank (src/form1040.ts)
  also?: string[];                             // an "also in: Philadelphia" line after it: the card is also in that deck
  species?: string;                            // a "species: Juniperus communis" line: the scientific name of the plant or animal
  eq?: { name: string; tex: string | null };   // an "eq: IS curve | Y = C + I + G" line: the card is about that equation (the Equations lens)
  lineup?: { lab: string; model: string };     // a "lineup: Anthropic | Claude 3" line after a card: its back shows that lab's milestone models with this one lit (src/aimodels.ts)
  asOf?: string;                               // an "as of: November 2026" line: true for now, not for good (a live topic's current state)
  code?: { lang: string; text: string };       // a fenced code block: shown with the question. A \u0000 in it marks the card's blank
  bureau?: string;                             // "[bureau: EGY] Which bureau covers Egypt?": a map card (src/bureaus.ts), the country's ISO code
  granth?: string;                             // "[granth: Sukhmani Sahib] Where is it?": the map of the Guru Granth Sahib, the place lit on the flip (src/sggs.ts)
  hand?: string;                               // "[hand: 10S 6H | 10C] What do you do?": a blackjack hand (src/blackjack.ts), your cards | the dealer's
  members?: { code: string; whose: boolean }; // "[members: NATO]" / "[whose: NATO]": a membership map card (src/memberships.ts)
  recall?: Recall;                             // a parts card: a ```parts block under a plain bullet, recalled one part at a time
  practice?: Practice;                         // a "[practice]" card: write a program; it's run and checked (src/python.ts)
  source?: string;                             // a "source: src/tree.ts" line: the file the code is quoted from (linked on GitHub)
  line?: number;                               // the line in the deck file of the bullet the card comes from (Edit a card)
  link?: string;                               // a "source: https://…" line: where the fact comes from (shown on the back)
  context: string | null;                      // the ## heading it sits under
  picture: { file?: string | null; url?: string | null; caption: string; width?: number } | null; // width: `![caption|300](…)`, at most that many pixels wide
  picture2?: { file?: string | null; url?: string | null; caption: string }; // a second picture line under the same card
  note: string | null;                         // a "> …" line: shown after the answer
  related: string[];                           // a "related: A, B" line under the heading: links to other things you're learning
  native: { name: string; lang: string; code?: string; roman?: string; for?: string }[]; // a "native: الكعبة (Arabic)" line: the name in its own language
  fp: string;                                  // fingerprint: changes when the card's text changes
}
/** A practice problem: the code you start from, the cases it's tested on (the lines it reads with input(), and what it
 *  should print), asserts run after it, and a model solution (shown on request, and checked by the audit). */
/** A parts card: 2 to 5 parts recalled one at a time (each with an optional cue), graded by how many you got. */
export interface Recall { steps: { cue: string | null; answer: string; role?: string; roman?: string }[]; anyOrder: boolean;
  lang?: string; code?: string; // a poem: `lang: Chinese` first in the block; each line gets a speaker, and the whole poem one more
 
  recipe?: 'pour' | 'serve' } // a ```recipe block: what goes in (drawn as a glass filling up), then how it's served
/** Recipe roles: the cue each block shows, and its color (styles.css .role-*). Method, glass, garnish and rim are "serve". */
export const RECIPE_ROLES: Record<string, string> = { spirit: 'Spirit', liqueur: 'Liqueur', vermouth: 'Vermouth', wine: 'Wine',
  sour: 'Sour', sweet: 'Sweet', bitters: 'Bitters', juice: 'Juice', top: 'Top with', cream: 'Cream', other: 'Also',
  method: 'Method', glass: 'Glass', garnish: 'Garnish', rim: 'Rim' };
const SERVE = new Set(['method', 'glass', 'garnish', 'rim']);
/** A ```recipe block: one "role: amount ingredient" per line. Makes a pour card (the ingredients) and a serve card. */
export function parseRecipe(text: string): { pour: Recall; serve: Recall } {
  const pour: Recall['steps'] = [], serve: Recall['steps'] = [];
  for (const raw of text.split('\n')) {
    const m = /^\s*([a-z]+)\s*:\s*(.+)$/i.exec(raw); if (!m) continue;
    const role = m[1].toLowerCase(), step = { cue: RECIPE_ROLES[role] ?? m[1], answer: m[2].trim(), role };
    (SERVE.has(role) ? serve : pour).push(step);
  }
  return { pour: { steps: pour, anyOrder: true, recipe: 'pour' }, serve: { steps: serve, anyOrder: true, recipe: 'serve' } };
}
/** At most this many parts on a card: about what working memory holds. Longer processes are split into stages. */
export const RECALL_MAX = 5;
export function parseRecall(text: string): Recall {
  let anyOrder = false, lang: string | undefined; const steps: Recall['steps'] = [];
  for (const raw of text.split('\n')) {
    const l = raw.trim(); if (!l) continue;
    if (/^#\s*any order$/i.test(l)) { anyOrder = true; continue; }
    const lg = /^lang:\s*(.+)$/i.exec(l); if (lg) { lang = lg[1].trim(); continue; }
    const m = /^(.*?)\s+::\s+(.+)$/.exec(l), body = (m ? m[2] : l).trim();
    // "床前明月光 | Chuáng qián míng yuè guāng": the line, then how it is said (shown under it once recalled)
    const bar = body.split(/\s+\|\s+/), answer = bar[0].trim(), roman = bar[1]?.trim();
    steps.push({ cue: m ? m[1].trim() : null, answer, ...(roman ? { roman } : {}) });
  }
  return { steps, anyOrder, ...(lang ? { lang, code: LANG_CODE[lang.toLowerCase()] } : {}) };
}
export interface Practice { starter: string; cases: { input: string; output: string | null }[]; check: string; solution: string }
export interface Deck { file: string; id: string; title: string; subject: string; path: string[]; intro: string | null; eras: string[]; schools: string[]; deep: boolean; after: string | null;
  lesson: string | null;                     // a `:::lesson … :::` block: a short read that comes before the cards
  objectives: string[]; chapter: string | null; // Security+ tags (src/secplus.ts): exam objectives, study-guide chapter
  follows: string[]; checked: string | null; // a live topic: the Wikipedia articles the weekly briefing reads, and when it last did
  cap: number[]; crs: string[];             // Policy: CAP subtopic codes and CRS policy areas (src/policy.ts), `cap: 1709`, `crs: …`
  shelves: string[];                         // `shelves: Music, Philosophy` (front matter): also listed in those subjects (People decks)
  shownIn: string[];                         // `shown in: Taxes` (front matter): also listed in those sections, by name (the IRS, filed under Treasury, shown in Taxes)
  anchors: { key: string; value: string }[]; // Gurbani decks: `angs:`, `raag:`, `author:`, `form:`, `ghar:`, `granth:` (front matter), shown atop the lesson
  icon?: string;                             // `icon: star` (front matter): the deck's icon in the Library (an IconName)
  band?: string;                             // `band: Directors` (front matter): in the skill tree, sit in this sibling folder's band instead of the deck's own folder
  person?: string;                           // `person: Alexander Pushkin` (front matter): the deck is about one person (their Wikipedia title, for the photo); the skill tree draws a circle. `person: yes` uses the deck's title.
  photo?: string;                            // `photo: File name.jpg` (front matter): a Wikimedia Commons file for the deck's round photo in the skill tree (else one of its card pictures is picked)
  device?: boolean;                          // made in the app and kept on this device only (Progress.myDecks)
  cards: { id: string; card: NoteCard }[] }

// Language names a deck can use → codes for the device voice.
const LANG_CODE: Record<string, string> = { akkadian: 'akk', sumerian: 'sux', egyptian: 'egy', hittite: 'hit', phoenician: 'phn', english: 'en', maori: 'mi', bengali: 'bn', pashto: 'ps', dari: 'fa', chechen: 'ce', kinyarwanda: 'rw', latvian: 'lv', samoan: 'sm', filipino: 'fil', 'māori': 'mi', catalan: 'ca', croatian: 'hr', czech: 'cs', danish: 'da', swedish: 'sv', arabic: 'ar', punjabi: 'pa', hebrew: 'he', italian: 'it', hindi: 'hi', greek: 'el', latin: 'it', sanskrit: 'hi', marathi: 'mr', rajasthani: 'hi', braj: 'hi', japanese: 'ja', chinese: 'zh', mandarin: 'zh', spanish: 'es', french: 'fr', german: 'de', persian: 'fa', portuguese: 'pt', russian: 'ru', korean: 'ko', turkish: 'tr', urdu: 'ur', polish: 'pl', hungarian: 'hu', vietnamese: 'vi', swahili: 'sw', amharic: 'am', armenian: 'hy', georgian: 'ka', tibetan: 'bo', thai: 'th', dutch: 'nl', bulgarian: 'bg', finnish: 'fi', norwegian: 'nb', icelandic: 'is', ukrainian: 'uk', romanian: 'ro', indonesian: 'id', malay: 'ms' };

/** A Gurbani deck's anchors (front matter), in the order the lesson shows them. */
export const ANCHORS = ['granth', 'angs', 'raag', 'author', 'form', 'ghar'];

/** Short, stable hash for card ids (FNV-1a, base 36). */
function hash(s: string) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function parseDeck(file: string, text: string): Deck {
  const fm = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  const meta: Record<string, string> = {};
  for (const line of fm?.[1].split('\n') ?? []) { const m = /^(\w+(?: \w+)?):\s*(.*)$/.exec(line); if (m) meta[m[1]] = m[2].trim(); }
  let body = fm ? text.slice(fm[0].length) : text;
  // A lesson: everything between a `:::lesson` line and a `:::` line, read before the cards (components/Lesson.tsx).
  let lesson: string | null = null;
  // (Replaced by as many empty lines as it had, so every card still knows its line in the file.)
  body = body.replace(/^:::lesson[ \t]*\n([\s\S]*?)\n:::[ \t]*$/m, (w: string, l: string) => { lesson = l.trim(); return '\n'.repeat(w.split('\n').length - 1); });
  const firstLine = fm ? fm[0].split('\n').length - (fm[0].endsWith('\n') ? 1 : 0) + 1 : 1; // the body's first line, 1-based
  // A number in front of a folder or file name only sets the order ("2 Ancient China" → Ancient China, second).
  const parts = file.replace(/^.*decks\//, '').replace(/\.md$/, '').split('/').map(p => p.replace(/^\d+\s+/, ''));
  const subject = meta.subject || parts[0];
  const path = meta.path ? meta.path.split('/').map(s => s.trim()).filter(Boolean) : parts.slice(1, -1);
  const title = meta.title || parts[parts.length - 1].replace(/[-_]/g, ' ');
  // `idpath:` keeps a deck's id (and so its progress) when its folder is renamed or moved: it names the old path.
  const id = slug([subject, ...(meta.idpath ? meta.idpath.split('/').map(x => x.trim()).filter(Boolean) : path), title].join(' '));
  // era: Prehistory, Ancient… (front matter): files the deck under its subject's "By era" lens as well.
  const eras = (meta.era ?? '').split(',').map(s => s.trim()).filter(Boolean);
  // school: Functionalism, Sociology of religion (front matter, an Ideas deck): the schools of thought the ideas belong to.
  const schools = (meta.school ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const cards: Deck['cards'] = [];
  // Lines like related: / native: / species: apply to the cards under *this* heading, wherever they sit in it. The same
  // heading can appear twice ("Which spirit?"), so cards remember which occurrence they're under.
  let section = 0; const secOf = new Map<string, number>();
  let context: string | null = null, picture: NoteCard['picture'] = null, related: string[] = [], native: NoteCard['native'] = [], species: string | undefined, intro: string[] = [], seenHeading = false;
  const add = (c: Omit<NoteCard, 'context' | 'picture' | 'note' | 'fp' | 'related' | 'native'>, key: string) => {
    const card: NoteCard = { ...c, context, picture, related, native, ...(species ? { species } : {}), note: null, fp: `${c.pre}|${c.answer}|${c.post}`, line: bulletLine };
    // The id ignores the answer, so fixing an answer keeps your progress (the fingerprint re-queues the card).
    // Cards were once written in British spelling; the app now uses American. The id reads the new spellings as the old
    // ones, so changing "flavour" to "flavor" keeps your progress on the card. (Only words that were changed; add any
    // future respelling here the same way.)
    const stable = key.replace(/\bflavor/g, 'flavour').replace(/\bcolorful/g, 'colourful').replace(/\bmodeled/g, 'modelled').replace(/\btraveler/g, 'traveller');
    let cid = `N-${id}-${hash((context ?? '') + '|' + stable)}`;
    while (cards.some(x => x.id === cid)) cid += 'x';
    cards.push({ id: cid, card }); secOf.set(cid, section);
  };
  // Code: a fenced block (```python … ```) right after a card is shown with that card ("This prints {{7}}." + the
  // program). A block with blanks in it is a card of its own, asked by the plain bullet above it ("- Fill in the loop:").
  let fence: { lang: string; lines: string[]; afterCard: boolean } | null = null, prompt: string | null = null;
  // An answer may hold one level of braces, for TeX: {{\frac{1}{1+g}|which factor?}}.
  const BLANK = /\{\{((?:[^|{}]|\{[^{}]*\})*)(?:\|([^}]*))?\}\}/g;
  let lastWasCard = false; // native: / a picture / also in: / > right after a card apply to that card (every card from that line)
  let lineFrom = 0;         // where the last bullet's cards start
  const lastCards = () => cards.slice(lineFrom);
  let lineNo = firstLine - 1, bulletLine = 0; // the line being read, and the last bullet's line (a code card's is its question's)
  for (const raw of body.split('\n')) {
    lineNo++;
    const line = raw.trim();
    if (fence) {
      if (!line.startsWith('```')) { fence.lines.push(raw); continue; }
      // Close the block: drop the indentation the whole block shares (it sits under a bullet), keep the rest.
      const ls = fence.lines; while (ls.length && !ls[ls.length - 1].trim()) ls.pop();
      const pad = Math.min(...ls.filter(l => l.trim()).map(l => /^\s*/.exec(l)![0].length));
      const text = ls.map(l => l.slice(pad)).join('\n'), lang = fence.lang, afterCard: boolean = fence.afterCard; fence = null;
      // A parts card: "- How a treaty takes effect" then a ```parts block, one "cue :: answer" per line.
      if (lang === 'parts' && prompt) {
        lineFrom = cards.length;
        const recall = parseRecall(text);
        add({ pre: prompt, answer: recall.steps.map(s => s.answer).join(' · '), post: '', front: true, recall }, 'parts:' + prompt);
        cards[cards.length - 1].card.fp += '|' + text;
        prompt = null; lastWasCard = true; continue;
      }
      // A recipe: "- A Negroni" then a ```recipe block: a pour card (what goes in) and a serve card (method, glass, garnish).
      if (lang === 'recipe' && prompt) {
        lineFrom = cards.length;
        const { pour, serve } = parseRecipe(text);
        for (const [r, q] of [[pour, ': what goes in?'], [serve, ': how is it served?']] as const) {
          if (!r.steps.length) continue;
          add({ pre: prompt + q, answer: r.steps.map(s => s.answer).join(' · '), post: '', front: true, recall: r }, 'recipe:' + r.recipe + ':' + prompt);
          cards[cards.length - 1].card.fp += '|' + text;
        }
        prompt = null; lastWasCard = true; continue;
      }
      const blanks = [...text.matchAll(BLANK)];
      if (blanks.length && prompt) {
        // One card per blank; the other blanks show their answers.
        lineFrom = cards.length;
        const keyText = prompt + '|' + text.replace(BLANK, '_');
        blanks.forEach((m, i) => {
          let k = 0;
          const shown = text.replace(BLANK, (_w, a: string) => (k++ === i ? '\u0000' : a));
          add({ pre: prompt!, answer: m[1], post: '', front: false, ...(m[2] ? { hint: m[2].trim() } : {}), code: { lang, text: shown } }, keyText + '#' + i);
        });
        for (const c of lastCards()) c.card.fp += '|' + text;
        prompt = null; lastWasCard = true; continue;
      }
      // A practice card's blocks: ```python (the starting code), ```input / ```output (a test case, as many as you like),
      // ```check (asserts), ```solution.
      const pr = afterCard ? lastCards().find(c => c.card.practice)?.card.practice : undefined;
      if (pr) {
        const last = pr.cases[pr.cases.length - 1];
        if (lang === 'input') pr.cases.push({ input: text, output: null });
        else if (lang === 'output') { if (last && last.output === null) last.output = text; else pr.cases.push({ input: '', output: text }); }
        else if (lang === 'check') pr.check = text;
        else if (lang === 'solution') pr.solution = text;
        else pr.starter = text;
        for (const c of lastCards()) c.card.fp += '|' + text;
        lastWasCard = true; continue;
      }
      if (afterCard) for (const c of lastCards()) { c.card.code = { lang, text }; c.card.fp += '|' + text; }
      lastWasCard = afterCard; continue;
    }
    if (line.startsWith('```')) { fence = { lang: line.slice(3).trim().toLowerCase() || 'text', lines: [], afterCard: lastWasCard }; continue; }
    if (!line) continue;
    const wasCard: boolean = lastWasCard; lastWasCard = false;
    // "source: src/tree.ts": where the code on the card above comes from; the card links to it on GitHub.
    // "as of: November 2026": the card is about the current state of things; shown on the card, rewritten when it changes.
    // "eq: Cobb-Douglas production function | Y = A K^{\alpha} N^{1-\alpha}": the cards above are about that equation;
    // all such cards, from any deck or course, are gathered under Equations. The formula after | is TeX.
    const eqLine = /^eq:\s*([^|]+?)\s*(?:\|\s*(.+))?$/i.exec(line);
    if (eqLine) { for (const c of lastCards()) c.card.eq = { name: eqLine[1], tex: eqLine[2]?.trim() ?? null }; lastWasCard = wasCard; continue; }
    // "lineup: Anthropic | Claude 3": the back of the card above shows where that model sits among its lab's milestone models.
    const lu = /^lineup:\s*([^|]+?)\s*\|\s*(.+)$/i.exec(line);
    if (lu) { for (const c of lastCards()) { c.card.lineup = { lab: lu[1], model: lu[2].trim() }; c.card.fp += '|lineup:' + lu[2].trim(); } lastWasCard = wasCard; continue; }
    const asOf = /^as of:\s*(.+)$/i.exec(line);
    if (asOf) { for (const c of lastCards()) { c.card.asOf = asOf[1].trim(); c.card.fp += '|' + asOf[1].trim(); } lastWasCard = wasCard; continue; }
    const srcLine = /^source:\s*(\S+)$/i.exec(line);
    // A web address is where the fact comes from (shown on the back); anything else is an app file the code is quoted from.
    if (srcLine) { for (const c of lastCards()) { if (/^https?:\/\//i.test(srcLine[1])) c.card.link = srcLine[1]; else c.card.source = srcLine[1]; } lastWasCard = wasCard; continue; }
    const h = /^#{1,3}\s+(.*)$/.exec(line);
    if (h) { prompt = null; section++; context = h[1]; picture = null; related = []; native = []; species = undefined; seenHeading = true; continue; }
    // "native: الكعبة (Arabic); Kaʿbah (Arabic, in Latin letters)": shown with a speaker button after the answer.
    // "species: Juniperus communis": the scientific name of the plant or animal, shown in italics after the answer.
    const sp = /^species:\s*(.+)$/i.exec(line);
    if (sp) {
      if (wasCard) { for (const c of lastCards()) c.card.species = sp[1].trim(); lastWasCard = true; continue; } // right after a card: that card only
      species = sp[1].trim(); for (const c of cards) if (secOf.get(c.id) === section) c.card.species = species; continue;
    }
    const nat = /^(?:native|local):\s*(.+)$/i.exec(line);
    if (nat) {
      // "Milan = Milano (Italian)": for the card whose answer is Milan only (a line with two blanks makes two cards).
      const forOf = new Map<object, string>();
      native = nat[1].split(';').map(x => { const k = /^([^=]+?)\s*=\s*(.+)$/.exec(x.trim()); const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(k ? k[2] : x.trim()); if (m && k) forOf.set(m, k[1].trim().toLowerCase()); return m; }).filter((m): m is RegExpExecArray => !!m)
        .map(m => {
          // "夏朝 Xià Cháo (Chinese)": the script first, then its romanization (pinyin, romaji…), shown under it.
          const sr = /^(.*?[^\x00-\u024f\s'’-])\s+([\x00-\u024f'’ -]+)$/.exec(m[1]);
          return { name: sr ? sr[1] : m[1], ...(sr ? { roman: sr[2].trim() } : {}), lang: m[2], code: LANG_CODE[m[2].toLowerCase().replace(/^(ancient|classical|modern) /, '')], ...(forOf.has(m) ? { for: forOf.get(m) } : {}) };
        });
      // Right after a card: that card only (the card whose answer is the name). Under the heading, before any card: all of them.
      const mine = (answer: string) => native.filter(n => !n.for || n.for === answer.toLowerCase()).map(({ for: _f, ...n }) => n);
      if (wasCard) { for (const c of lastCards()) c.card.native = mine(c.card.answer); native = []; lastWasCard = true; continue; }
      for (const c of cards) if (secOf.get(c.id) === section) c.card.native = mine(c.card.answer);
      continue;
    }
    const rel = /^related:\s*(.+)$/i.exec(line);
    // Applies to every card under this heading, wherever the line sits.
    if (rel) { related = rel[1].split(',').map(x => x.trim()).filter(Boolean); for (const c of cards) if (secOf.get(c.id) === section) c.card.related = related; continue; }
    const img = /^!\[([^\]]*)\]\((.+)\)$/.exec(line); // file names can contain brackets: "Golden Temple (Amritsar).jpg"
    if (img) {
      // "![A Negroni|300](…)": shown at most 300 pixels wide (set by dragging the picture's corner in the editor).
      const sized = /^(.*?)\s*\|\s*(\d{2,4})$/.exec(img[1]), cap = (sized ? sized[1] : img[1]) || context || '', width = sized ? { width: +sized[2] } : {};
      const src = img[2], pic = src.startsWith('commons:') ? { file: src.slice(8), caption: cap, ...width } : { url: src, caption: cap, ...width };
      // Right after a card: that card's own picture (the oracle bone on the card about Shang writing). Otherwise the heading's.
      // A second picture line under the same card adds a second photo (a word with two meanings).
      if (wasCard) { for (const c of lastCards()) { if (c.card.picture && c.card.picture !== picture) c.card.picture2 = pic; else c.card.picture = pic; } lastWasCard = true; continue; }
      picture = pic; continue;
    }
    // "also in: Philadelphia, New Jersey" after a card: it also appears in those decks (by title), e.g. History by place.
    const alsoIn = /^also in:\s*(.+)$/i.exec(line);
    if (alsoIn) { for (const c of lastCards()) c.card.also = alsoIn[1].split(',').map(x => x.trim()).filter(Boolean); lastWasCard = wasCard; continue; }
    if (line.startsWith('>')) { for (const c of lastCards()) c.card.note = (c.card.note ? c.card.note + ' ' : '') + line.replace(/^>\s?/, ''); lastWasCard = wasCard; continue; }
    const b = /^[-*]\s+(.*)$/.exec(line);
    if (!b) { if (!seenHeading) intro.push(line); continue; }
    let t = b[1];
    bulletLine = lineNo;
    lastWasCard = true; lineFrom = cards.length; prompt = null;
    // "[practice] Ask for a name and greet it": a practice card (its code blocks follow).
    const prac = /^\[practice\]\s*(.+)$/i.exec(t);
    if (prac) { add({ pre: prac[1], answer: 'its solution', post: '', front: false, practice: { starter: '', cases: [], check: '', solution: '' } }, 'practice:' + prac[1]); continue; }
    // "[table: He Ne Ar | also: Og] Select the noble gases.": answered on the periodic table.
    const pt = /^\[table:\s*([^\]]+)\]\s*(.+)$/i.exec(t);
    if (pt) { const { unknown, ...q } = parseTable(pt[1]); if (q.answer.length && !unknown.length) add({ pre: pt[2], answer: q.answer.map(x => BY_SYMBOL.get(x)!.name).join(', '), post: '', front: true, table: q }, 'table:' + pt[2]); continue; }
    // "[strata: Mesozoic]": a time-scale card drawn from src/geotime.ts (the unit's place and its blank parts).
    const st = /^\[strata:\s*([^\]]+)\]\s*(.*)$/i.exec(t);
    if (st) { add({ pre: st[2] || `The parts of the ${st[1]}, oldest at the bottom`, answer: st[1], post: '', front: true, strata: st[1].trim() }, 'strata:' + st[1]); continue; }
    // "[budget: spending]": the budget drawn as blocks sized by dollars, their names blank (src/budget.ts). The answer is
    // the names, biggest first, so a new year's numbers that reorder them bring the card back.
    const bg = /^\[budget:\s*([a-z]+)\]\s*(.*)$/i.exec(t);
    if (bg) { const k = bg[1].toLowerCase(), sl = BUDGET_CARDS[k]?.(); add({ pre: bg[2] || 'The federal budget', answer: sl ? sl.filter(x => x.key !== 'rest').map(x => x.name).join(', ') : '', post: '', front: true, budget: k }, 'budget:' + k); continue; }
    // "[1040: 11a] How do you fill in line 11a?": the line with the lines it's made from and an example household's
    // numbers (src/form1040.ts); the answer is how to fill it in. A schedule's line: "[1040: C 31]", "[1040: SE 12]",
    // "[1040: 1 10]" (Schedule 1); a household can be named at the end ("[1040: 13a brooks]").
    const fm1040 = /^\[1040:\s*((?:(?:C|SE|E|S1|S2|1|2|8995)\s+)?[0-9]+[a-z]?(?:\s+[a-z]+)?)\]\s*(.*)$/i.exec(t);
    if (fm1040) { const n = fm1040[1].trim(); add({ pre: fm1040[2] || `Line ${n} of Form 1040`, answer: FORM_CARDS(n) ?? '', post: '', front: true, form1040: n }, cardId(n)); continue; }
    // "[bureau: EGY] Which regional bureau covers Egypt?": a map card; the answer comes from src/bureaus.ts.
    const bu = /^\[bureau:\s*([A-Za-z]{3})\]\s*(.+)$/i.exec(t);
    if (bu) { const b = bureauOf(bu[1]); add({ pre: bu[2], answer: b ? bureauAnswer(b) : '', post: '', front: true, bureau: bu[1].toUpperCase() }, 'bureau:' + bu[1].toUpperCase()); continue; }
    // "[granth: Sukhmani Sahib] Where in the Granth is Sukhmani Sahib?": the strip of the Granth's angs, the place lit
    // once flipped; the answer (its angs and raag) comes from src/sggs.ts.
    const gr = /^\[granth:\s*([^\]]+)\]\s*(.+)$/i.exec(t);
    if (gr) { const g = granthPlace(gr[1]); add({ pre: gr[2], answer: g ? g.where.charAt(0).toUpperCase() + g.where.slice(1) : '', post: '', front: true, granth: gr[1].trim() }, 'granth:' + gr[1].trim().toLowerCase()); continue; }
    // "[hand: 10S 6H | 10C] What do you do?": a blackjack hand drawn as cards; the move comes from the strategy chart in
    // src/blackjack.ts (checked against the odds by the audit), and is part of the fingerprint, so a fix brings it back.
    const hd = /^\[hand:\s*([^\]]+)\]\s*(.+)$/i.exec(t);
    if (hd) { const h = parseHand(hd[1]); add({ pre: hd[2], answer: h ? answerFor(h) : '', post: '', front: true, hand: hd[1].trim().toUpperCase().replace(/\s+/g, ' ') }, 'hand:' + hd[1].trim().toUpperCase().replace(/\s+/g, ' ')); continue; }
    // "[members: NATO] Picture NATO's members" (the name → its members lit on the map) and "[whose: NATO] Whose members
    // are these?" (the map → the name): membership map cards; the members come from src/memberships.ts, and a change in
    // them changes the fingerprint, so the card comes back.
    const mem = /^\[(members|whose):\s*([A-Za-z0-9-]+)\]\s*(.+)$/i.exec(t);
    if (mem) {
      const m = membership(mem[2]), whose = mem[1].toLowerCase() === 'whose';
      add({ pre: mem[3], answer: m ? (whose ? m.name : memberCount(m)) : '', post: '', front: true, members: { code: mem[2].toUpperCase(), whose }, ...(m ? { asOf: m.asOf } : {}) }, mem[1].toLowerCase() + ':' + mem[2].toUpperCase());
      if (m) cards[cards.length - 1].card.fp += '|' + (m.states ?? m.iso3).join(' ');
      continue;
    }
    // "[picture]" in a cloze: the heading's picture is shown as the question.
    const picFirst = /\[picture\]/i.test(t) && /\{\{/.test(t);
    if (picFirst) t = t.replace(/\s*\[picture\]\s*/i, ' ').trim();
    // "[listen] आप कहाँ रहते हैं? :: Where do you live?": the Hindi is played with its text hidden and you answer with the
    // meaning. "[listen: Which word is it?] …" changes the question. The id comes from what is spoken.
    const ls = /^\[listen(?::\s*([^\]]+))?\]\s*(.+?)\s+::\s+(.+)$/i.exec(t);
    if (ls) { add({ pre: ls[1]?.trim() || 'What does it mean?', answer: ls[3], post: '', front: true, listen: ls[2].trim() }, 'listen:' + ls[2].trim()); continue; }
    const fb = /^(.*?)\s+(:::|::)\s+(.*)$/.exec(t);
    if (fb) {
      // "What is made from this? [picture] :: gin": the picture is shown as the question.
      if (/\[picture\]/i.test(fb[1])) { add({ pre: fb[1].replace(/\s*\[picture\]\s*/i, ' ').trim(), answer: fb[3], post: '', front: true, pictureFirst: true }, fb[1]); continue; }
      add({ pre: fb[1], answer: fb[3], post: '', front: true }, fb[1]);
      if (fb[2] === ':::') add({ pre: fb[3], answer: fb[1], post: '', front: true }, '↺' + fb[3]); // both directions
      continue;
    }
    // {{answer}} or {{answer|hint}}: the hint ("what city?") replaces the plain "what?" until the card is flipped.
    const blanks = [...t.matchAll(/\{\{((?:[^|{}]|\{[^{}]*\})*)(?:\|([^}]*))?\}\}/g)];
    if (!blanks.length) { prompt = t; continue; } // a plain bullet is a note to yourself, or the question for a code block below it
    // {{c1::order}} … {{c1::sensitivity}}: blanks with the same number are hidden together on one card (a short list
    // learned as one fact); unnumbered blanks each make their own card.
    const group = (m: RegExpMatchArray) => /^c(\d+)::/.exec(m[1])?.[1] ?? null;
    const strip = (x: string) => x.replace(/^c\d+::/, '');
    const keyText = t.replace(/\{\{(?:[^{}]|\{[^{}]*\})*\}\}/g, '_');
    const plainAll = (x: string) => x.replace(/\{\{(?:c\d+::)?((?:[^|{}]|\{[^{}]*\})*)(?:\|[^}]*)?\}\}/g, '$1');
    const done = new Set<string>();
    blanks.forEach((m, i) => {
      const g = group(m);
      if (!g) {
        const before = plainAll(t.slice(0, m.index)), after = plainAll(t.slice(m.index! + m[0].length));
        add({ pre: before, answer: m[1], post: after, front: false, ...(m[2] ? { hint: m[2].trim() } : {}), ...(picFirst ? { pictureFirst: true } : {}) }, keyText + '#' + i);
        return;
      }
      if (done.has(g)) return;
      done.add(g);
      const parts: NonNullable<NoteCard['parts']> = [];
      let at = 0;
      for (const n of blanks) {
        parts.push(plainAll(t.slice(at, n.index)));
        parts.push(group(n) === g ? { answer: strip(n[1]), ...(n[2] ? { hint: n[2].trim() } : {}) } : strip(n[1]));
        at = n.index! + n[0].length;
      }
      parts.push(plainAll(t.slice(at)));
      const answers = blanks.filter(n => group(n) === g).map(n => strip(n[1]));
      add({ pre: plainAll(t), answer: answers.join(', '), post: '', front: false, parts, ...(picFirst ? { pictureFirst: true } : {}) }, keyText + '#c' + g);
    });
  }
  // The intro keeps its lines (a book's summary page has paragraphs); `depth: deep` marks a deck of deep cuts.
  return { file, id, title, subject, path, intro: intro.join('\n') || null, eras, schools, deep: meta.depth === 'deep', after: meta.after?.trim() || null, lesson,
    objectives: (meta.objectives ?? '').split(',').map(s => s.trim()).filter(Boolean), chapter: meta.chapter || null, follows: (meta.follows ?? '').split(';').map(s => s.trim()).filter(Boolean), checked: meta.checked || null,
    cap: (meta.cap ?? '').split(',').map(s => Number(s.trim())).filter(Boolean), crs: (meta.crs ?? '').split(';').map(s => s.trim()).filter(Boolean), shelves: (meta.shelves ?? '').split(',').map(s => s.trim()).filter(Boolean), shownIn: (meta['shown in'] ?? '').split(',').map(s => s.trim()).filter(Boolean),
    anchors: ANCHORS.filter(k => meta[k]).map(k => ({ key: k, value: meta[k] })), ...(meta.icon ? { icon: meta.icon } : {}), ...(meta.band ? { band: meta.band } : {}), ...(meta.photo ? { photo: meta.photo.replace(/^File:/i, '').replace(/_/g, ' ') } : {}), ...(meta.person ? { person: /^(yes|true)$/i.test(meta.person) ? title : meta.person } : {}), cards };
}

// Every deck file under geo-quest/decks (bundled at build time; README files are documentation, not decks).
// (Outside Vite, e.g. in a test script, import.meta.glob doesn't exist: no decks.)
let files: Record<string, string> = {};
try { files = import.meta.glob('../decks/**/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>; } catch { /* not built by Vite */ }
// Decks made in the app and kept on this device (Progress.myDecks: the same Markdown, under the path the file would
// have). Read here, at start-up, so they become subjects, sections and decks like any other; the app reloads itself
// after one is saved. Once a deck is published and merged, the repo's copy (same id) takes over and this one is skipped.
export interface DeviceDeck { file: string; text: string }
let deviceFiles: DeviceDeck[] = [];
try { deviceFiles = (JSON.parse(localStorage.getItem('geoquest:v1') ?? '{}').myDecks ?? []) as DeviceDeck[]; } catch { /* no storage */ }
/** The repo path of a deck file ("../decks/X/Y.md" → "geo-quest/decks/X/Y.md"). */
export const repoPath = (file: string) => 'geo-quest/' + file.replace(/^\.\.\//, '');
/** A hand-written card's source, for Edit a card: the deck file (in the repo, or on this device), its text, the card's line. */
export function cardSource(cardId: string): { path: string; text: string; line: number; deck: Deck; device: boolean } | null {
  for (const d of DECKS) {
    const c = d.cards.find(x => x.id === cardId);
    if (!c) continue;
    const text = d.device ? deviceFiles.find(x => x.file === d.file)?.text : files[d.file];
    return text && c.card.line ? { path: repoPath(d.file), text, line: c.card.line, deck: d, device: !!d.device } : null;
  }
  return null;
}
/** A deck's text as built (repo decks) or as saved (device decks). */
export const deckText = (d: Deck) => (d.device ? deviceFiles.find(x => x.file === d.file)?.text : files[d.file]) ?? null;
/** The lines that make up the card starting at `line`: its bullet and what's attached (code blocks, native:, notes…),
 *  up to the next bullet, heading or empty line. Returned as 0-based [start, end). */
export function cardBlock(text: string, line: number): [number, number] {
  const ls = text.split('\n'), start = line - 1;
  let end = start + 1, fenced = false;
  for (; end < ls.length; end++) {
    const l = ls[end].trim();
    if (l.startsWith('```')) { fenced = !fenced; continue; }
    if (fenced) continue;
    if (!l || /^[-*]\s/.test(l) || l.startsWith('#') || l.startsWith(':::')) break;
  }
  return [start, end];
}
// Decks built from data in the app itself (the geologic time scale and the federal budget, each shared with its chart).
const BUILT: [string, string][] = [['../decks/Earth history/Geologic time scale.md', geotimeDeck()], ['../decks/Earth history/Epochs of the Cenozoic.md', epochDeck()],
  ['../decks/Policy/1 Macroeconomics/The federal budget/2 The numbers.md', budgetDeck()]];
const REPO_DECKS = [...Object.entries(files).filter(([f]) => !/README\.md$/i.test(f)), ...BUILT].map(([f, t]) => parseDeck(f, t));
/** Device decks now in the repo too (published and merged): skipped, and dropped from progress by the app. */
export const PUBLISHED_DEVICE = deviceFiles.filter(x => REPO_DECKS.some(d => d.file === x.file || d.id === parseDeck(x.file, x.text).id)).map(x => x.file);
export const DECKS: Deck[] = [...REPO_DECKS, ...deviceFiles.filter(x => !PUBLISHED_DEVICE.includes(x.file)).map(x => ({ ...parseDeck(x.file, x.text), device: true }))]
  // Folder and file order (numbers first). Compared without ".md", so "Hashing" comes before "Hashing - going further".
  .sort((a, b) => a.file.replace(/^.*decks\//, '').replace(/\.md$/, '').localeCompare(b.file.replace(/^.*decks\//, '').replace(/\.md$/, ''), 'en', { numeric: true }));
export const NOTE_SUBJECTS = [...new Set(DECKS.map(d => d.subject))];
/** The Live topics lens: every deck that follows an ongoing story. */
export const LIVE = 'Live topics';
export const HAS_LIVE = DECKS.some(d => d.follows.length);
/** The Equations lens: every card tagged `eq:`, grouped by equation, under the course it first appears in. */
export const EQUATIONS = 'Equations';
export const HAS_EQUATIONS = DECKS.some(d => d.cards.some(c => c.card.eq));

/** The world eras a deck can be tagged with (`era:`), oldest first. Rough world-history spans; a deck can name two. */
export const ERAS = [
  { key: 'prehistory', section: 'All prehistory', span: 'before writing' },
  { key: 'ancient', section: 'All ancient history', span: 'to about AD 500' },
  { key: 'medieval', section: 'All medieval history', span: 'about 500–1500' },
  { key: 'early modern', section: 'All early modern history', span: 'about 1500–1800' },
  { key: 'modern', section: 'All modern history', span: 'about 1800–1945' },
  { key: 'contemporary', section: 'All contemporary history', span: '1945 to today' },
];

/**
 * History's shelves. Thirty country and topic folders side by side was too long to scan, so they sit on a few regional
 * shelves (History › European history › History of France). This only changes where a deck is *shown*: a deck's id still
 * comes from its folder, so no progress is lost and no file has to move. Order here is the order on screen. A folder can
 * also sit inside another (Bangladesh, Nepal and Sri Lanka inside South Asia; the apartheid era inside Africa).
 * A History folder that isn't listed simply stays directly under History until it is given a shelf.
 */
export const HISTORY_SHELVES: { shelf: string; folders: { name: string; inside?: string }[] }[] = [
  { shelf: 'Prehistory', folders: [{ name: 'Human prehistory' }] },
  { shelf: 'Ancient history', folders: [{ name: 'History of ancient Mesopotamia' }, { name: 'The ancient Near East beyond Mesopotamia' }, { name: 'History of ancient Egypt' }, { name: 'History of ancient Greece' }, { name: 'History of ancient Rome' }, { name: 'History of ancient Persia' }] },
  { shelf: 'European history', folders: [{ name: 'Middle Ages' }, { name: 'History of the Byzantine Empire' }, { name: 'History of France' }, { name: 'Napoleonic Wars' }, { name: 'History of Russia' }, { name: 'Crimean War' }, { name: 'History of Ukraine' }] },
  { shelf: 'Middle Eastern history', folders: [{ name: 'History of the Middle East' }, { name: 'History of the Ottoman Empire' }, { name: 'History of Turkey' }, { name: 'Jewish history' }] },
  { shelf: 'Asian history', folders: [{ name: 'History of China' }, { name: 'History of Japan' }, { name: 'History of Central Asia' }, { name: 'History of South Asia' }, { name: 'History of Bangladesh', inside: 'History of South Asia' }, { name: 'History of Nepal', inside: 'History of South Asia' }, { name: 'History of Sri Lanka', inside: 'History of South Asia' }] },
  { shelf: 'African history', folders: [{ name: 'History of Africa' }, { name: 'The apartheid era', inside: 'History of Africa' }] },
  { shelf: 'American history', folders: [{ name: 'History of the United States' }, { name: 'History of the ancient Americas' }, { name: 'History of South America' }] },
  { shelf: 'Religious history', folders: [{ name: 'History of Christianity' }, { name: 'History of Islam' }, { name: 'History of Hinduism' }, { name: 'History of Buddhism' }, { name: 'History of Sikhism' }] },
];
export const HISTORY_SHELF_NAMES = new Set(HISTORY_SHELVES.map(s => s.shelf));
/** The History shelf a folder sits on ("History of China" → "Asian history"), if any. */
export const shelfOfHistoryFolder = (folder: string): string | undefined => HISTORY_SHELVES.find(sh => sh.folders.some(f => f.name === folder))?.shelf;
/** The sections between History and a folder: its shelf, and the folder it sits inside, if any. */
const historyPrefix = (folder: string): string[] => {
  for (const s of HISTORY_SHELVES) { const f = s.folders.find(x => x.name === folder); if (f) return f.inside ? [s.shelf, f.inside] : [s.shelf]; }
  return [];
};

/** Register note decks as sections (subject › path…) and groups (one per deck), and return their cards as items. */
export function registerNotes(): Place[] {
  const out: Place[] = [];
  // History's shelves are claimed first, in their on-screen order (sections list in the order they were claimed).
  if (DECKS.some(d => d.subject === 'History')) for (const s of HISTORY_SHELVES) {
    claimSection(s.shelf, claimSection('History', null));
    for (const f of s.folders) claimSection(f.name, f.inside ?? s.shelf);
  }
  for (const d of DECKS) {
    const chain: string[] = [];
    const secs = d.subject === 'History' && d.path.length ? [d.subject, ...historyPrefix(d.path[0]), ...d.path] : [d.subject, ...d.path];
    for (const sec of secs) chain.push(claimSection(sec, chain.length ? chain[chain.length - 1] : null));
    const gid = 'n-' + d.id;
    // Deep cuts unlock once half of the core deck beside them (same folder, not deep) is known; `after: Deck title` names the deck to wait for instead (stages: 2 waits for 1, 3 for 2).
    const core = d.after ? DECKS.find(x => x.title === d.after && x.subject === d.subject) : d.deep ? DECKS.find(x => !x.deep && x.subject === d.subject && x.path.join('/') === d.path.join('/') && d.title.startsWith(x.title)) ?? DECKS.find(x => !x.deep && x.subject === d.subject && x.path.join('/') === d.path.join('/')) : undefined;
    if (!GROUPS.some(g => g.id === gid)) GROUPS.push({ id: gid, section: chain[chain.length - 1], name: d.title, layer: 'note', topics: [{ id: 'notes', name: 'Cards', icon: (d.icon ?? 'book') as IconName }], note: d.intro ?? undefined, ...(d.device ? { device: true } : {}), ...(core ? { requires: `n-${core.id}/notes` } : {}),
      ...(d.lesson ? { lesson: d.lesson } : {}), ...(d.objectives.length || d.chapter ? { secplus: { objectives: d.objectives, chapter: d.chapter } } : {}), ...(d.anchors.length ? { anchors: d.anchors } : {}) });
    for (const { id, card } of d.cards) out.push({ id, layer: 'note', group: gid, name: card.context ?? d.title, capitals: [], capitalAnswer: null, card, deckTitle: d.title, deckPath: [d.subject, ...d.path], native: card.native.length ? card.native : undefined, species: card.species } as unknown as Place);
  }
  // Lenses: a deck tagged `era: Prehistory` is also listed under <subject> › By era › All prehistory, next to every
  // other deck of that era from any country (China's Paleolithic, the Americas' first peoples…). Filed once, shown in
  // both places, one set of progress; the eras are a fixed list, so the lens reads in time order.
  for (const era of ERAS) for (const d of DECKS.filter(x => x.eras.some(e => e.toLowerCase() === era.key))) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!;
    const sec = claimSection(era.section, claimSection('By era', d.subject));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Schools of thought: an Ideas deck tagged `school: Functionalism` is also listed under <subject> › By school of thought ›
  // "Functionalism", beside every other thinker's ideas in that school, so you can compare figures across the people
  // folders. Filed once under its person, one set of progress; the names are free text and listed A to Z.
  for (const school of [...new Set(DECKS.flatMap(d => d.schools))].sort((a, b) => a.localeCompare(b, 'en'))) for (const d of DECKS.filter(x => x.schools.includes(school))) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(school, claimSection('By school of thought', d.subject));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Security+ lenses: a lesson tagged `objectives: 1.4` is also listed under Cybersecurity › By exam objective ›
  // "1.4 Cryptographic solutions", and `chapter: 7` under By book chapter › "Ch. 7 Cryptography and the PKI", in exam
  // order, so it lines up with the owner's Study Lab. Filed once, one set of progress.
  const byCode = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
  for (const code of [...new Set(DECKS.flatMap(d => d.objectives))].sort(byCode)) for (const d of DECKS.filter(x => x.objectives.includes(code))) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(objectiveName(code), claimSection('By exam objective', d.subject));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  for (const ch of [...new Set(DECKS.map(d => d.chapter).filter((c): c is string => !!c))].sort(byCode)) for (const d of DECKS.filter(x => x.chapter === ch)) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(chapterName(ch), claimSection('By book chapter', d.subject));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Policy: a deck tagged `crs: Science, Technology, Communications` (the Congressional Research Service's policy area,
  // src/policy.ts) is also listed under Policy › By CRS policy area, beside every other deck in that area. Filed once,
  // under its CAP topic, or in another subject (a law under Government › Congress); one set of progress. Always under
  // Policy, whatever the deck's own subject, so every bucket is in one place.
  for (const area of [...new Set(DECKS.flatMap(d => d.crs))].sort()) for (const d of DECKS.filter(x => x.crs.includes(area))) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(area, claimSection('By CRS policy area', 'Policy'));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Live topics: a deck that follows Wikipedia articles (`follows:`) is also listed under Live topics, its own subject,
  // beside every other ongoing story. The weekly briefing reads those articles and suggests cards (scripts/briefing.mjs).
  for (const d of DECKS.filter(x => x.follows.length)) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(LIVE, null);
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Shelves: a deck tagged `shelves: Music` (a person's life, filed once under People) is also listed under
  // Music › "Music: people" (a Policy deck shelved in Economics, under "Economics: policy"), so a deck that crosses
  // subjects shows in each of them with one set of progress.
  for (const d of DECKS) for (const shelf of d.shelves) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!, sec = claimSection(`${shelf}: ${d.subject.toLowerCase()}`, claimSection(shelf, null));
    if (!g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Shown in: a deck filed in one place and listed in another section too, by that section's name (`shown in: Taxes`:
  // the IRS lives under Government › United States › Department of the Treasury and is listed under Policy › Taxes).
  // One set of progress. A name that matches no section is ignored (the audit refuses it).
  for (const d of DECKS) for (const sec of d.shownIn) {
    const g = GROUPS.find(x => x.id === 'n-' + d.id)!;
    if (SECTIONS.includes(sec) && g.section !== sec && !g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
  }
  // Equations: one group per equation, filed under Equations › <the course it first appears in> (Macroeconomics for
  // Public Policy…), and also under every other course that uses it. A card's progress is shared with its own deck.
  const eqGroups = new Map<string, string>();
  const display = (t: string) => '$$' + t + '$$';
  for (const d of DECKS) for (const { id, card } of d.cards) {
    if (!card.eq) continue;
    const course = d.path[0] ?? d.subject, gid = 'eq-' + slug(card.eq.name);
    const sec = claimSection(course, claimSection(EQUATIONS, null));
    let g = GROUPS.find(x => x.id === gid);
    if (!g) { g = { id: gid, section: sec, name: card.eq.name, layer: 'note', topics: [{ id: 'notes', name: 'Cards', icon: 'book' }], ...(card.eq.tex ? { note: display(card.eq.tex) } : {}) }; GROUPS.push(g); }
    else if (g.section !== sec && !g.alsoInSections?.includes(sec)) g.alsoInSections = [...(g.alsoInSections ?? []), sec];
    if (card.eq.tex && !g.note) g.note = display(card.eq.tex);
    eqGroups.set(id, gid);
  }
  // Cards tagged "also in: <deck title>" are listed in that deck too (one set of progress).
  const byTitle = new Map(DECKS.map(d => [d.title.toLowerCase(), 'n-' + d.id]));
  for (const p of out) {
    const also = (p as unknown as { card?: NoteCard }).card?.also;
    // A deck title can hold commas ("Part VII: Nuclear weapons, deterrence, existential risk"): try the whole line first.
    const whole = also?.join(', ').toLowerCase();
    if (also?.length) p.alsoIn = (whole && byTitle.has(whole) ? [byTitle.get(whole)!] : also.map(t => byTitle.get(t.toLowerCase()))).filter((g): g is string => !!g);
    const eg = eqGroups.get(p.id); if (eg) p.alsoIn = [...(p.alsoIn ?? []), eg];
  }
  return out;
}
