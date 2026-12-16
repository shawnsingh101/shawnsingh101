#!/usr/bin/env node
// Suggests a picture for each card in a deck that has none, the way the owner does by hand: find the card's subject on
// English Wikipedia and take that article's main picture (the one in its box at the top).
//   node scripts/suggest-pictures.mjs "decks/History/History of Turkey/1 Ancient Anatolia and Thrace (to 330 BC).md"
// By default it only PRINTS suggestions (matched article + `![caption](commons:File)` line) for a person to check: a search can
// land on the wrong article ("Alma" the river vs the battle). A folder works too (every deck inside it).
// --sentence (with --apply) is the second pass for cards the name match missed.
// With --apply it writes the picture line right under the card, but only when the article's title closely matches the answer
// (same name, or one contains the other), only for proper-name answers (not dates or ideas), and never the same file twice
// in a deck. Review the diff afterward.
// Why it is polite: Wikimedia answers 429 to scripts with no descriptive User-Agent or that go too fast. One request per
// card, one second apart, with a back-off on 429, and answers cached in the scratch folder so a re-run asks for nothing twice.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
const UA = 'IntelligenceQuest-picture-suggester/1.0 (flashcard project; https://github.com/shawnsingh101/shawnsingh101)';
const CACHE = join(process.env.TMPDIR || '/tmp', 'iq-picture-cache.json');
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(params) {
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', ...params });
  for (let wait = 2000, i = 0; i < 5; i++, wait *= 2) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(wait); continue; }
    return r.json();
  }
  throw new Error('Wikipedia kept refusing: ' + url);
}
async function lookup(term, context) {
  const key = `${term}|${context}`;
  if (key in cache) return cache[key];
  const j = await api({ action: 'query', generator: 'search', gsrsearch: `${term} ${context}`, gsrlimit: '1', prop: 'pageimages', piprop: 'name', redirects: '1' });
  const page = Object.values(j.query?.pages ?? {})[0];
  const hit = page?.pageimage ? { title: page.title, file: page.pageimage.replace(/_/g, ' ') } : null;
  cache[key] = hit; writeFileSync(CACHE, JSON.stringify(cache)); await sleep(1000);
  return hit;
}
const args = process.argv.slice(2), apply = args.includes('--apply'), sentence = args.includes('--sentence'), target = args.find(a => !a.startsWith('--'));
if (!target) { console.error('usage: suggest-pictures.mjs <deck.md or folder> [--apply]'); process.exit(1); }
const walk = d => statSync(d).isDirectory() ? readdirSync(d).sort().flatMap(f => walk(join(d, f))) : d.endsWith('.md') ? [d] : [];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, ' ').trim();
const BROAD = /^(europe|asia|africa|america|russia|britain|great britain|england|france|germany|italy|spain|turkey|india|china|japan|egypt|iran|iraq|israel|united states|ottoman empire|soviet union|roman empire|middle east|world war i|world war ii|history|middle ages|nepal|sri lanka|bangladesh|pakistan|greece|rome|persia|islam|christianity|hinduism|buddhism|judaism)$/;
const JUNK = /^(list|timeline|outline|index|bibliography|glossary|chronology)\b/i; // overview pages, not the thing itself
const closeMatch = (answer, title) => { if (JUNK.test(title) && !JUNK.test(answer)) return false; const a = norm(answer), b = norm(title); return a.length > 3 && b.length > 3 && (a === b || a.includes(b) || b.includes(a)); };
let found = 0, applied = 0;
for (const file of walk(target)) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const context = (/^title:\s*(.*)$/m.exec(lines.join('\n'))?.[1] ?? '').replace(/\(.*?\)/g, '').replace(/[:–—].*$/, '').trim();
  const used = new Set(lines.filter(l => l.startsWith('![')).map(l => /commons:(.*)\)$/.exec(l)?.[1]));
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    out.push(lines[i]);
    const m = /^- (.*\{\{.*)$/.exec(lines[i]); if (!m) continue;
    let j = i + 1; while (j < lines.length && /^(native|species|related|also in|>)/.test(lines[j])) j++;
    if (/^!\[/.test(lines[j] ?? '')) continue; // already has a picture
    const answers = [...m[1].matchAll(/\{\{(?:c\d+::)?([^}|]+)/g)].map(x => x[1].trim()).filter(a => a.length > 2 && !/^\d+$/.test(a));
    if (!answers.length) continue;
    if (apply && !sentence && !/^\p{Lu}/u.test(answers[0])) continue; // names only
    // --sentence: search with the whole card; accept only an article whose name appears in the card (and isn't a broad country or region)
    const text = m[1].replace(/\{\{(?:c\d+::)?([^}|]*)[^}]*\}\}/g, '$1').replace(/[*_`]/g, '');
    const hit = sentence ? await lookup(text.slice(0, 200), '') : await lookup(answers[0], context);
    if (!hit) continue;
    if (sentence && (norm(hit.title).length < 5 || !` ${norm(text)} `.includes(` ${norm(hit.title)} `) || BROAD.test(norm(hit.title)) || JUNK.test(hit.title))) continue;
    found++;
    if (!apply) { console.log(`${file}:${i + 1}: ${answers[0]} → ${hit.title}\n   ![${hit.title}](commons:${hit.file})`); continue; }
    if ((!sentence && !closeMatch(answers[0], hit.title)) || used.has(hit.file) || /\.(ogg|oga|mp3|wav|webm)$/i.test(hit.file)) continue;
    used.add(hit.file); applied++; out.push(`![${hit.title.replace(/[\[\]]/g, '')}](commons:${hit.file})`);
  }
  if (apply && out.length !== lines.length) writeFileSync(file, out.join('\n'));
  if (apply) console.error(`${file.replace(/^.*decks\//, '')}: ${out.length - lines.length} added`);
}
console.error(`${found} found, ${applied} added`);
