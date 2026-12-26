// Content audit (npm run audit): parse every deck the way the app does and flag empty answers, leftover markup,
// front/back cards, headings that give the answer away, "also in" targets that don't exist, unknown languages.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseDeck, RECALL_MAX, HISTORY_SHELF_NAMES } from '../src/notes';
import { parseFlow } from '../src/flow';
import { parseGraph } from '../src/graph';
import katex from 'katex';
import { parseEquations } from '../src/equations';
import { parseTable } from '../src/elements';
import { geotimeDeck, epochDeck } from '../src/geotime';
import { budgetDeck } from '../src/budget';
import { aiLab, aiModel } from '../src/aimodels';
import { FORM, RETURNS, cardLine, lineOf, tableTax, type FormId } from '../src/form1040';
import { boxes } from './blackjack-check';
import { capSub, CRS } from '../src/policy';
import { parseGurbani, squash, GURMUKHI } from '../src/gurbani';
import checkedGurbani from '../data/gurbani-checked.json';
const ROOT = join(process.cwd(), 'decks');
const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.md$/.test(f) && !/README/i.test(f) ? [p] : []; });
const files: [string, string][] = walk(ROOT).map(f => ['../decks/' + f.slice(ROOT.length + 1), readFileSync(f, 'utf8')]);
files.push(['../decks/Earth history/Geologic time scale.md', geotimeDeck()], ['../decks/Earth history/Epochs of the Cenozoic.md', epochDeck()],
  ['../decks/Policy/1 Macroeconomics/The federal budget/2 The numbers.md', budgetDeck()]);
const decks = files.map(([f, t]) => ({ f, d: parseDeck(f, t) }));
const issues: string[] = []; const pics = new Set<string>(); const urls = new Set<string>();
const titles = new Set(decks.map(x => x.d.title.toLowerCase()));
const ids = new Map<string, string>();
let n = 0;
// Math: every $…$, $$…$$ and derivation line must be valid TeX (KaTeX would otherwise show it in red).
const MATH = /\$\$([\s\S]+?)\$\$|\$(?=[^\s$])((?:\\\$|[^$])+?)(?<=[^\s\\])\$(?!\d)/g;
function checkTex(src: string, where: string) { try { katex.renderToString(src.replace('\u0000', '\\boxed{?}'), { throwOnError: true, strict: false }); } catch (e) { issues.push(`TEX ${where}: ${(e as Error).message.slice(0, 120)}`); } }
function checkMath(text: string, where: string) { for (const m of text.matchAll(MATH)) checkTex(m[1] ?? m[2], where); }
// A graph: every line readable, every shift and equilibrium names a curve.
function checkGraph(text: string, where: string) { for (const e of parseGraph(text).errors) issues.push(`GRAPH ${where}: ${e}`); }
function checkDerive(text: string, where: string) { for (const l of text.split('\n').filter(x => x.trim() && !/^#\s/.test(x.trim()))) checkTex(l.split('::')[0], where); }
// A flow diagram: two or more actors, and every step names one of them (a typo would draw an arrow to nowhere).
function checkFlow(text: string, where: string) {
  const { actors, steps } = parseFlow(text);
  if (actors.length < 2) issues.push(`FLOW needs two or more actors ${where}`);
  for (const s of steps) if (s.from < 0 || s.to < 0) issues.push(`FLOW step names no actor ${where}: "${s.label.slice(0, 50)}"`);
}
// Equation definitions: every formula and symbol valid TeX; every eq: tag on a card has a definition (checked below).
const eqDir = join(process.cwd(), 'equations');
const defs = existsSync(eqDir) ? readdirSync(eqDir).filter(x => x.endsWith('.md')).flatMap(x => parseEquations(readFileSync(join(eqDir, x), 'utf8'))) : [];
const defNames = new Set(defs.map(d => d.name.toLowerCase()));
for (const d of defs) {
  checkTex(d.tex, `equation ${d.name}`);
  for (const s of d.symbols) checkTex(s.sym, `equation ${d.name}, symbol`);
  if (d.example) checkMath(d.example, `equation ${d.name}, example`); else issues.push(`EQUATION no example: ${d.name}`);
  if (!d.symbols.length) issues.push(`EQUATION no symbols: ${d.name}`);
}
for (const { f, d } of decks) {
  // A [table: …] line with a symbol that doesn't exist is skipped by the app, so name it here.
  for (const m of files.find(x => x[0] === f)![1].matchAll(/^\s*- \[table:\s*([^\]]+)\]/gim)) { const t = parseTable(m[1]); if (t.unknown.length || !t.answer.length) issues.push(`TABLE ${f}: ${t.unknown.length ? 'unknown element ' + t.unknown.join(' ') : 'no elements'} in [table: ${m[1]}]`); }
  // Edit a card opens the card's own line: every card must know it, and it must be a bullet.
  const src = files.find(x => x[0] === f)![1].split('\n');
  for (const { card: c } of d.cards) if (!c.line || !/^\s*[-*]\s/.test(src[c.line - 1] ?? '')) issues.push(`LINE ${f}: "${c.pre.slice(0, 50)}" points at line ${c.line}: "${(src[(c.line ?? 1) - 1] ?? '').slice(0, 50)}"`);
  // A picture line the app can't read is skipped without a word, so the card just has no picture: catch it here.
  // The form is ![caption](commons:File name.jpg) or ![caption](https://…); `![File.jpg)` (no "](commons:") is the usual slip.
  let fence = false;
  src.forEach((l, i) => { if (l.trim().startsWith('```')) fence = !fence; if (!fence && l.trim().startsWith('![') && !/^!\[[^\]]*\]\((commons:.+|https?:\/\/.+|figures\/.+|uploads\/.+)\)$/.test(l.trim())) issues.push(`PICTURE ${f}:${i + 1} can't be read: "${l.trim().slice(0, 70)}" (write ![caption](commons:File name.jpg))`); });
  // A picture of the owner's own (sent from the app) must have come with the edit.
  for (const m of files.find(x => x[0] === f)![1].matchAll(/^!\[[^\]]*\]\((uploads\/[^)]+)\)\s*$/gm)) if (!existsSync(join(process.cwd(), 'public', m[1]))) issues.push(`PICTURE missing ${f}: public/${m[1]}`);
  // A lesson's flows are checked the same way; and a lesson needs cards to go with it.
  for (const m of (d.lesson ?? '').matchAll(/```flow\n([\s\S]*?)\n```/g)) checkFlow(m[1], `${f} (lesson)`);
  for (const m of (d.lesson ?? '').matchAll(/```graph\n([\s\S]*?)\n```/g)) checkGraph(m[1], `${f} (lesson)`);
  for (const m of (d.lesson ?? '').matchAll(/```derive\n([\s\S]*?)\n```/g)) checkDerive(m[1], `${f} (lesson)`);
  checkMath((d.lesson ?? '').replace(/```[\s\S]*?```/g, ''), `${f} (lesson)`);
  if (d.lesson && !d.cards.length) issues.push(`LESSON without cards ${f}`);
  // The app's own drawn figures (public/figures/…) must exist.
  for (const m of (d.lesson ?? '').matchAll(/\]\((figures\/[^)]+)\)/g)) if (!require('fs').existsSync(join(process.cwd(), 'public', m[1]))) issues.push(`FIGURE missing ${f}: ${m[1]}`);
  // A lens deck (History of AI) has no cards of its own: other decks' cards are shown in it ("also in").
  if (!d.cards.length && !decks.some(x => x.d.cards.some(c => c.card.also?.some(t => t.toLowerCase() === d.title.toLowerCase())))) issues.push(`EMPTY deck: ${f}`);
  for (const { id, card: c } of d.cards) {
    n++;
    if (ids.has(id)) issues.push(`DUP id ${id}: ${f} & ${ids.get(id)}`); ids.set(id, f);
    const text = `${c.pre} ${c.answer} ${c.post}`;
    if (!c.answer?.trim() && !c.strata) issues.push(`NO ANSWER ${f}: ${c.pre.slice(0, 60)}`);
    if ((/\{\{|::/.test(text) || (/\}\}/.test(text) && !text.includes('$'))) && !c.front) issues.push(`MARKUP LEFT ${f}: ${text.slice(0, 80)}`); // TeX may end in }}
    if (c.granth && !c.answer) issues.push(`GRANTH ${f}: "${c.granth}" is no section, bani or part of the Granth src/sggs.ts knows`);
    if (c.hand && !c.answer) issues.push(`HAND ${f}: "${c.hand}" isn't a hand the chart covers (write it as 10S 6H | 10C)`);
    if (c.bureau && !c.answer) issues.push(`BUREAU ${f}: no regional bureau covers ${c.bureau} (src/bureaus.ts)`);
    if (c.members && !c.answer) issues.push(`MEMBERS ${f}: no group ${c.members.code} in src/memberships.ts`);
    if (c.lineup) { const lab = aiLab(c.lineup.lab); if (!lab) issues.push(`LINEUP ${f}: no lab "${c.lineup.lab}" in src/aimodels.ts`); else if (!aiModel(lab, c.lineup.model)) issues.push(`LINEUP ${f}: ${lab.name} has no model "${c.lineup.model}" in src/aimodels.ts`); }
    if (c.form1040 && !c.answer) issues.push(`1040 ${f}: line ${c.form1040} has no "fill" (how to fill it in) in src/form1040.ts`);
    if (c.budget && !c.answer) issues.push(`BUDGET ${f}: no budget picture "${c.budget}" (src/budget.ts BUDGET_CARDS)`);
    if (c.front && !c.table && !c.strata && !c.budget && !c.form1040 && !c.pictureFirst && !c.recall && !c.bureau && !c.members && !c.hand && !c.granth && !c.listen) issues.push(`FRONT/BACK ${f}: ${c.pre.slice(0, 70)}`);
    // A listening card needs its own native: line, so the device knows which voice reads it and the flip shows the respelling.
    if (c.listen && !c.native.some(x => x.code)) issues.push(`LISTEN no native line ${f}: ${c.listen.slice(0, 50)}`);
    // The question must not give the answer away: an acronym answer followed by its spelled-out name, "{{DNS}} (Domain
    // Name System)", or the answer written out elsewhere on the card. The expansion belongs in the answer, shown on the flip.
    if (!c.front && !c.practice && !c.parts) {
      const acr = /^[A-Z][A-Za-z0-9-]{1,9}$/.test(c.answer.trim()) && /[A-Z].*[A-Z]/.test(c.answer);
      if (acr && /^\s*\(/.test(c.post)) issues.push(`GIVEAWAY ${f}: "${c.answer}" is spelled out right after the blank: ${c.post.slice(0, 50)}`);
      const rest = `${c.pre} ${c.post}`.toLowerCase(), a2 = c.answer.toLowerCase().replace(/^(the|a|an) /, '').replace(/[`"]/g, '');
      // (A quoted value read out of code shown on the card, `["blue", "fin"][1]` → "fin", is the skill, not a give-away.)
      if (a2.length > 2 && !/^\d+$/.test(a2) && !/^`["']/.test(c.answer.trim()) && new RegExp(`(^|[^a-z0-9])${a2.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(rest)) issues.push(`GIVEAWAY ${f}: the answer "${c.answer}" also appears in the question`);
    }
    // the heading must not give the answer away
    const ans = c.answer.toLowerCase().replace(/^(the|a|an) /, '');
    if (c.context && ans.length > 3 && c.context.toLowerCase().includes(ans) && !c.strata && !c.budget) issues.push(`SPOILER ${f}: heading "${c.context}" ⊇ answer "${c.answer}"`);
    // A card stands alone: cards are shuffled, so one that opens "That book…" or "Its first building…" points at a card you may
    // not have seen. Name the thing instead. (A card with code, a diagram or parts shown with it carries its own context.)
    if (!c.front && !c.code && !c.practice && !c.parts && !c.pictureFirst && !/\[picture\]/.test(c.pre) && /^(That|These|Its|The same|There (he|she|they|it)|Then|Afterward)\b/.test(c.pre.trim())) issues.push(`DANGLING ${f}: "${c.pre.trim().slice(0, 50)}" refers to another card; name the thing`);
    if (!(c.also && titles.has(c.also.join(', ').toLowerCase()))) for (const a of c.also ?? []) if (!titles.has(a.toLowerCase())) issues.push(`ALSO-IN target missing ${f}: ${a}`);
    // Code quoted from the app (Under the hood): the file must exist and still contain the code, blank filled in, so a card
    // never teaches a line that has since changed. Spacing is ignored.
    if (c.code && /\{\{/.test(c.code.text)) issues.push(`MARKUP LEFT in code ${f}: ${c.pre.slice(0, 60)}`);
    if (c.source) {
      const path = [join(process.cwd(), c.source), join(process.cwd(), '..', c.source)].find(existsSync);
      const squash = (x: string) => x.replace(/\s+/g, ' ').trim();
      if (!path) issues.push(`SOURCE missing ${f}: ${c.source}`);
      else if (!c.code) issues.push(`SOURCE without code ${f}: ${c.pre.slice(0, 60)}`);
      else if (!squash(readFileSync(path, 'utf8')).includes(squash(c.code.text.replace('\u0000', c.answer)))) issues.push(`CODE CHANGED ${f}: ${c.source} no longer has "${squash(c.code.text.replace('\u0000', c.answer)).slice(0, 70)}"`);
    }
    // Practice cards: the solution must pass every test, run with the same runner the app uses (public/practice-runner.py);
    // and the starting code alone must not, or there'd be nothing to do.
    // Parts cards: 2 to 5 parts (what working memory holds); longer processes are split into stages.
    if (c.recall) {
      const n = c.recall.steps.length;
      if (n < 2 || n > RECALL_MAX) issues.push(`PARTS ${f}: "${c.pre.slice(0, 60)}" has ${n} parts (2 to ${RECALL_MAX}; split a longer process into stages)`);
      // A recipe's ingredient may not be named in the drink's own name ("Gin and tonic: what goes in?").
      if (c.recall.recipe === 'pour') for (const s of c.recall.steps) {
        const what = s.answer.toLowerCase().replace(/^(fill|top|splash|add|a few drops|a dash|dash)( with| of)?\s+/, '').replace(/^[\d¼½¾⅓⅔.\s]+(oz|tsp|tbsp|shots?|parts?)?\s*(of\s+)?/, '').trim();
        if (what.length > 3 && c.pre.toLowerCase().includes(what)) issues.push(`GIVEAWAY ${f}: "${s.answer}" is named in "${c.pre.slice(0, 50)}"`);
      }
      for (const s of c.recall.steps) { checkMath(s.answer, f); if (s.cue) checkMath(s.cue, f); if (s.cue && s.answer.length > 3 && s.cue.toLowerCase().includes(s.answer.toLowerCase())) issues.push(`GIVEAWAY ${f}: the part "${s.answer}" is in its cue`); }
    }
    if (c.practice) {
      const p = c.practice;
      const run = (src: string) => {
        const r = spawnSync('python3', ['-I', join(process.cwd(), 'public/practice-runner.py')], { input: JSON.stringify({ src, cases: p.cases.length ? p.cases : [{ input: '' }], check: p.check }), encoding: 'utf8', timeout: 10000 });
        const results: { output: string; error: { type: string; message: string } | null }[] = JSON.parse(r.stdout || '[]');
        const norm = (x: string) => x.split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '');
        return (p.cases.length ? p.cases : [{ input: '', output: null }]).map((k, i) => !results[i] ? 'no result' : results[i].error ? `${results[i].error!.type}: ${results[i].error!.message}` : k.output != null && norm(results[i].output) !== norm(k.output) ? `printed "${norm(results[i].output)}", not "${norm(k.output)}"` : null);
      };
      if (!p.solution) issues.push(`PRACTICE no solution ${f}: ${c.pre.slice(0, 50)}`);
      else if (!p.cases.length && !p.check) issues.push(`PRACTICE no tests ${f}: ${c.pre.slice(0, 50)}`);
      else {
        const bad = run(p.solution).map((x, i) => x && `test ${i + 1}: ${x}`).filter(Boolean);
        if (bad.length) issues.push(`PRACTICE solution fails ${f}: ${c.pre.slice(0, 40)}… ${bad.join('; ')}`);
        if (run(p.starter).every(x => !x)) issues.push(`PRACTICE starter already passes ${f}: ${c.pre.slice(0, 50)}`);
      }
    }
    if (c.eq && !defNames.has(c.eq.name.toLowerCase())) issues.push(`EQUATION undefined ${f}: "${c.eq.name}" (add it to equations/)`);
    // TeX in an answer must sit inside a formula, or it shows as raw text ("1-\alpha").
    const inMath = ((c.pre.replace(/\\\$/g, '').match(/\$/g) ?? []).length % 2) === 1;
    if (!c.code && !inMath && /\\[a-zA-Z]/.test(c.answer) && !c.answer.includes('$')) issues.push(`TEX OUTSIDE MATH ${f}: answer "${c.answer}"`);
    if (c.code?.lang === 'flow') checkFlow(c.code.text, `${f}: ${c.pre.slice(0, 40)}`);
    if (c.code?.lang === 'graph') checkGraph(c.code.text, `${f}: ${c.pre.slice(0, 40)}`);
    if (c.code?.lang === 'derive') checkDerive(c.code.text, `${f}: ${c.pre.slice(0, 40)}`);
    checkMath(`${c.pre}\u0000${c.post}`, `${f}: ${c.pre.slice(0, 40)}`); checkMath(c.answer, `${f}: ${c.pre.slice(0, 40)}`); if (c.note) checkMath(c.note, `${f} note`);
    if (c.picture?.file) pics.add(c.picture.file);
    if (c.picture?.url) urls.add(c.picture.url);
    if (c.picture?.url?.startsWith('figures/') && !require('fs').existsSync(join(process.cwd(), 'public', c.picture.url))) issues.push(`FIGURE missing ${f}: ${c.picture.url}`);
    for (const nn of c.native) if (!nn.code) issues.push(`NATIVE no lang code ${f}: ${nn.name} (${nn.lang})`);
    if (c.native.length && !c.front && ans && !c.native.some(() => true)) {}
  }
}
// A "- [listen] …" line without " :: " would become a silent note.
for (const { f, d } of decks) { const lines = files.find(x => x[0] === f)![1].split('\n').filter(l => /^\s*[-*]\s+\[listen/i.test(l)).length; if (lines !== d.cards.filter(c => c.card.listen).length) issues.push(`UNREAD CARD ${f}: a [listen] line was not read (write - [listen] Hindi :: English)`); }
// A special card line ("- [members: …]", "- [hand: …]") that the parser didn't read becomes a silent note: refuse it.
for (const [f, t] of files) for (const l of t.split('\n')) {
  const m = /^[-*]\s+\[(members|whose|bureau|hand|strata|budget|1040|practice|granth)[:\]]\s*([^\]]*)\]?\s*(.*)$/i.exec(l.trim());
  const d = decks.find(x => x.f === f)?.d;
  if (m && d && !d.cards.some(c => (m[3] && c.card.pre === m[3].trim()) || (m[1].toLowerCase() === 'practice' && c.card.practice))) issues.push(`UNREAD CARD ${f}: ${l.trim().slice(0, 70)}`);
}
// Gurbani: every quoted line is in a ```gurbani block, in three lines (Gurmukhi, transliteration, English), and found by
// scripts/build-sggs.mjs in the Shabad OS database at the ang the block names (data/gurbani-checked.json). So a typo in
// the Gurmukhi, a wrong ang, or a line outside the three-line form can't reach a card. A name in Gurmukhi (three words
// or fewer) may sit anywhere; a longer run of Gurmukhi outside a block is a quote without its block.
const CHECKED = (checkedGurbani as { lines: Record<string, { granth: string; ang: number }> }).lines;
for (const [f, t] of files) {
  const blocks = [...t.matchAll(/^\s*```gurbani\s*\n([\s\S]*?)\n\s*```/gm)];
  for (const m of blocks) {
    const g = parseGurbani(m[1].replace(/\{\{([^|}]*)(\|[^}]*)?\}\}/g, '$1'));
    for (const e of g.errors) issues.push(`GURBANI ${f}: ${e}`);
    for (const v of g.verses) { const c = CHECKED[squash(v.gurmukhi)]; if (!c || c.granth !== g.granth || c.ang !== g.ang) issues.push(`GURBANI ${f}: "${v.gurmukhi.slice(0, 50)}" isn't checked at ${g.granth}, ang ${g.ang} (run node scripts/build-sggs.mjs)`); }
    if (/\{\{/.test(m[1].split('\n').filter(l => GURMUKHI.test(l)).join(''))) issues.push(`GURBANI ${f}: a blank in the Gurmukhi line (blank the transliteration or the English)`);
  }
  const rest = t.replace(/^\s*```gurbani\s*\n[\s\S]*?\n\s*```/gm, '');
  for (const l of rest.split('\n')) {
    if (/^\s*(native|local):/i.test(l)) continue;
    const run = l.match(/[\u0A00-\u0A7F]+(?:[\s,;]+[\u0A00-\u0A7F]+){3,}/);
    if (run) issues.push(`GURBANI ${f}: Gurmukhi outside a gurbani block: "${run[0].slice(0, 50)}" (quote it in a \`\`\`gurbani block)`);
  }
}
// Policy: every deck's CAP subtopic code and CRS policy area must exist (src/policy.ts), or it lands in no bucket.
for (const { f, d } of decks) {
  for (const c of d.cap) if (!capSub(c)) issues.push(`CAP ${f}: no CAP subtopic ${c} (src/policy.ts)`);
  for (const a of d.crs) if (!CRS.includes(a)) issues.push(`CRS ${f}: "${a}" isn't one of the 32 CRS policy areas (src/policy.ts)`);
}
// Form 1040: the tax worked out from the brackets must match the IRS's own 2025 Tax Table (row 61,400–61,450, married
// filing jointly: $6,894), and the example household must flow to the same line 16.
if (tableTax(61_400) !== 6_894) issues.push(`1040 tax table: ${tableTax(61_400)} for $61,400 married filing jointly; the IRS's 2025 table says $6,894`);
// The 1040 deck writes the household's numbers into its cards and lesson; they must be the ones src/form1040.ts works out.
for (const [n, want] of [['11a', 94_900], ['15', 61_400], ['16', 6_894], ['19', 4_400], ['24', 2_494], ['34', 1_406]] as const)
  if (lineOf(n, FORM)?.value !== want) issues.push(`1040: line ${n} is ${lineOf(n, FORM)?.value}, but The 1040 line by line says ${want}`);
// The business household (Business and rental income): its tax against the IRS's 2025 Tax Table (row 58,600–58,650,
// married filing jointly: $6,558), and every number the deck writes out against what src/form1040.ts works out.
if (tableTax(58_628) !== 6_558) issues.push(`1040 tax table: ${tableTax(58_628)} for $58,628 married filing jointly; the IRS's 2025 table says $6,558`);
for (const [form, n, want] of [['C', '42', 310_000], ['C', '5', 110_000], ['C', '28', 64_000], ['C', '31', 46_000], ['SE', '4a', 42_481], ['SE', '10', 5_268], ['SE', '11', 1_232], ['SE', '12', 6_500], ['SE', '13', 3_250],
  ['E', '18', 7_272], ['E', '20', 21_272], ['E', '21', 3_928], ['S1', '10', 49_928], ['F8995', '1i', 42_750], ['F8995', '15', 8_550], ['1040', '9', 101_928], ['1040', '11a', 98_678], ['1040', '14', 40_050],
  ['1040', '15', 58_628], ['1040', '16', 6_558], ['1040', '23', 6_500], ['1040', '24', 10_858], ['1040', '33', 10_600], ['1040', '37', 258]] as [FormId, string, number][])
  if (lineOf(n, RETURNS.brooks, form)?.value !== want) issues.push(`1040 (Brooks): ${form} line ${n} is ${lineOf(n, RETURNS.brooks, form)?.value}, but Business and rental income says ${want}`);
// Every [1040: …] card must name a line that exists.
for (const [f, t] of files) for (const m of t.matchAll(/^[-*]\s+\[1040:\s*([^\]]+)\]/gm)) if (!cardLine(m[1])) issues.push(`1040 ${f}: no line "${m[1]}" in src/form1040.ts`);
// `shown in: Taxes` must name a section some deck is filed in, or the deck is listed nowhere new.
const sectionNames = new Set([...decks.flatMap(({ d }) => [d.subject, ...d.path]), ...HISTORY_SHELF_NAMES]); // History's shelves (Ancient history…) are sections too
for (const { f, d } of decks) for (const sec of d.shownIn) if (!sectionNames.has(sec)) issues.push(`SHOWN IN ${f}: no section named "${sec}"`);
// Blackjack: every box of the strategy chart (src/blackjack.ts) must be the best move by the odds.
for (const b of boxes().filter(x => !x.ok)) issues.push(`BLACKJACK chart says ${b.chart} for ${b.row} vs ${b.up === 11 ? 'A' : b.up}; the odds say ${b.best}`);
console.log(`${decks.length} decks, ${n} cards`);
console.log(issues.join('\n') || 'no issues');
require('fs').writeFileSync(join(process.cwd(), 'tests/.deck-pics.json'), JSON.stringify({ files: [...pics], urls: [...urls] }));
// Vocabulary in a language deck (a single word or short phrase with its own-language line) needs an example sentence.
// The letter decks and the listening and speaking decks, which are sentences already, are left out.
for (const { f, d } of decks) if (d.subject === 'Languages' && !/Listening|Model answers|0 Script\/[12] /.test(f)) for (const { card: c } of d.cards) {
  const word = c.native[0]?.name;
  if (word && !/Say in /.test(c.pre) && !/Example:/.test(c.note ?? '')) issues.push(`EXAMPLE ${f}: no "> Example:" sentence for ${word}`);
}
if (issues.length) process.exitCode = 1;
