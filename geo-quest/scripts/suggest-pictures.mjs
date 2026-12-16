#!/usr/bin/env node
// Suggests a picture for each card in a deck that has none, the way the owner does by hand: find the card's subject on
// English Wikipedia and take that article's main picture (the one in its box at the top).
//   node scripts/suggest-pictures.mjs "decks/History/History of Turkey/1 Ancient Anatolia and Thrace (to 330 BC).md"
// It only PRINTS suggestions (matched article + `![caption](commons:File)` line) for a person to check: a search can land on the
// wrong article ("Alma" the river vs the battle), so nothing is written to a deck. Paste the lines you accept under the card.
// Why it is polite: Wikimedia answers 429 to scripts with no descriptive User-Agent or that go too fast. One request per
// card, one second apart, with a back-off on 429, and answers cached in the scratch folder so a re-run asks for nothing twice.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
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
const file = process.argv[2];
if (!file) { console.error('usage: suggest-pictures.mjs <deck.md>'); process.exit(1); }
const lines = readFileSync(file, 'utf8').split('\n');
const context = (/^title:\s*(.*)$/m.exec(lines.join('\n'))?.[1] ?? '').replace(/\(.*?\)/g, '').trim();
let n = 0;
for (let i = 0; i < lines.length; i++) {
  const m = /^- (.*\{\{.*)$/.exec(lines[i]); if (!m) continue;
  let j = i + 1; while (j < lines.length && /^(native|species|related|also in|>)/.test(lines[j])) j++;
  if (/^!\[/.test(lines[j] ?? '')) continue; // already has a picture
  const answers = [...m[1].matchAll(/\{\{(?:c\d+::)?([^}|]+)/g)].map(x => x[1].trim()).filter(a => a.length > 2 && !/^\d+$/.test(a));
  if (!answers.length) continue;
  const hit = await lookup(answers[0], context);
  if (hit) { n++; console.log(`line ${i + 1}: ${m[1].replace(/\{\{([^}|]*)[^}]*\}\}/g, '$1').slice(0, 90)}\n   → ${hit.title}\n   ![${hit.title}](commons:${hit.file})`); }
}
console.error(`${n} suggestions`);
