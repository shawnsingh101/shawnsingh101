// Sri Guru Granth Sahib: the Granth's map and the check on every quoted line (node scripts/build-sggs.mjs).
//
// Reads the Shabad OS database (@shabados/database on npm, MIT; the Gurbani itself is public domain), the whole of the
// Guru Granth Sahib and the Dasam Granth line by line with each line's ang. Writes two files:
//   data/sggs.json            the Granth's 51 sections (before the raags, the 31 raags, after the raags) with their
//                             first and last ang and how many lines each holds; each author's share; the ghar numbers
//                             each raag uses. src/sggs.ts reads it for the map of the Granth.
//   data/gurbani-checked.json every Gurmukhi line quoted in a ```gurbani block in decks/, found in the database at the
//                             ang the block names. The audit refuses a block whose line isn't in this file, so a line
//                             with a typo, or a wrong ang, can't reach a card. Run this script after quoting a new line.
//
// The database is downloaded once (about 150 MB) into the system's temp folder; pass a path to master.sqlite to use
// another copy: node scripts/build-sggs.mjs /path/to/master.sqlite
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const VERSION = '5.0.0-next.0';
const ROOT = process.cwd();

function database() {
  if (process.argv[2]) return process.argv[2];
  const dir = join(tmpdir(), 'shabados-' + VERSION), db = join(dir, 'package/dist/master.sqlite');
  if (existsSync(db)) return db;
  mkdirSync(dir, { recursive: true });
  const tgz = join(dir, 'db.tgz');
  console.log('Downloading the Shabad OS database…');
  execFileSync('curl', ['-sSfL', '-o', tgz, `https://registry.npmjs.org/@shabados/database/-/database-${VERSION}.tgz`]);
  execFileSync('tar', ['xzf', tgz, '-C', dir, 'package/dist/master.sqlite']);
  return db;
}

const db = new DatabaseSync(database(), { readOnly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);

// Every line of a granth, in order, with its ang and Gurmukhi (the database's "primary" text, vishraams marked ; and ,).
function linesOf(source) {
  return q(`select s.source_order as sec, lg.id as grp, lg.author_id as author, json_extract(al.additional, '$.page') as ang, json_extract(al.additional, '$.line') as line, al.data as text
    from sections s join line_groups lg on lg.section_id = s.id join lines l on l.line_group_id = lg.id
    join asset_lines al on al.line_id = l.id and al.type = 'primary'
    where s.source_id = ? order by s.source_order, lg.section_order, l.line_group_order`, source);
}
const sggs = linesOf('SGGS');

// The Granth's sections in order: four before the raags, 31 raags, sixteen after (the database lists the Bhatts'
// swayye by Guru, five sections, where the Granth's own index has one).
const sections = q(`select source_order as n, json_extract(name, '$.Latn') as name from sections where source_id = 'SGGS' order by source_order`).map(s => {
  const ls = sggs.filter(l => l.sec === s.n);
  // Ghar numbers used in the raag's headings: "ਘਰੁ ੨", "ਘਰੁ ੧੭" (Gurmukhi digits).
  const ghar = new Set();
  for (const l of ls) for (const m of l.text.matchAll(/ਘਰੁ\s*([੦-੯]+)/g)) ghar.add(Number([...m[1]].map(d => '੦੧੨੩੪੫੬੭੮੯'.indexOf(d)).join('')));
  return { n: s.n, name: s.name, from: Math.min(...ls.map(l => l.ang)), to: Math.max(...ls.map(l => l.ang)), lines: ls.length, ghar: [...ghar].sort((a, b) => a - b) };
});

const authors = q(`select a.id, json_extract(a.name, '$.Latn') as name, json_extract(a.name, '$.Guru') as gurmukhi, count(*) as lines, count(distinct lg.id) as groups
  from line_groups lg join sections s on s.id = lg.section_id join authors a on a.id = lg.author_id join lines l on l.line_group_id = lg.id
  where s.source_id = 'SGGS' group by a.id order by lines desc`);

writeFileSync(join(ROOT, 'data/sggs.json'), JSON.stringify({
  _readme: 'Built by scripts/build-sggs.mjs from the Shabad OS database (@shabados/database ' + VERSION + '). Do not edit by hand: run the script.',
  angs: Math.max(...sggs.map(l => l.ang)), lines: sggs.length, sections, authors,
}, null, 1) + '\n');
console.log(`data/sggs.json: ${sections.length} sections, ${authors.length} authors, ${sggs.length} lines over ${Math.max(...sggs.map(l => l.ang))} angs`);

// ---- the quoted lines ---------------------------------------------------------------------------------------------
// Compared letters only: vishraam marks, spaces, ॥ and verse numbers don't count, so a line can be quoted with or
// without its closing "॥੧॥". A verse may run over several database lines; a part of a line is quoted with "…".
const squash = s => s.replace(/[;,.॥।\s੦-੯]/g, '').replace(/…/g, '');
const GRANTHS = { 'Sri Guru Granth Sahib': sggs, 'Dasam Granth': linesOf('SDGR') };
const index = Object.fromEntries(Object.entries(GRANTHS).map(([k, ls]) => [k, ls.map(l => ({ ang: l.ang, s: squash(l.text) }))]));

function find(granth, text) {
  const ls = index[granth], parts = text.split('…').map(squash).filter(Boolean);
  const angs = new Set();
  for (let i = 0; i < ls.length; i++) {
    let run = '';
    for (let k = i; k < Math.min(ls.length, i + 6); k++) {
      run += ls[k].s;
      // Whole lines: the verse is exactly lines i..k. Part of a line ("…"): its pieces appear in order inside them.
      const whole = parts.length === 1 && !text.includes('…') && run === parts[0];
      let at = 0; const piece = text.includes('…') && parts.every(p => (at = run.indexOf(p, at)) >= 0 && (at += p.length));
      if (whole || piece) { angs.add(ls[i].ang); break; }
      if (run.length > parts.join('').length + 200) break;
    }
  }
  return [...angs];
}

const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : f.endsWith('.md') ? [p] : []; });
const GURMUKHI = /[਀-੿]/;
const checked = {}, missing = [];
for (const file of walk(join(ROOT, 'decks'))) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/^\s*```gurbani\s*\n([\s\S]*?)\n\s*```/gm)) {
    const lines = m[1].split('\n').map(l => l.trim()).filter(Boolean);
    const granth = /^granth:\s*(.+)$/im.exec(m[1])?.[1].trim() ?? 'Sri Guru Granth Sahib', ang = Number(/^ang:\s*(\d+)/im.exec(m[1])?.[1]);
    for (const l of lines.filter(x => GURMUKHI.test(x))) {
      const found = GRANTHS[granth] ? find(granth, l) : [];
      if (found.includes(ang)) checked[squash(l)] = { granth, ang, line: l };
      else missing.push(`${file.slice(ROOT.length + 1)}: "${l}" is not on ${granth === 'Dasam Granth' ? 'page' : 'ang'} ${ang} of the ${granth}${found.length ? ` (found on ${found.join(', ')})` : ' (not found)'}`);
    }
  }
}
writeFileSync(join(ROOT, 'data/gurbani-checked.json'), JSON.stringify({ _readme: 'Built by scripts/build-sggs.mjs: every Gurmukhi line quoted in a ```gurbani block, found in the Shabad OS database at the ang the block names. The audit refuses a quoted line missing here.', lines: checked }, null, 1) + '\n');
console.log(`data/gurbani-checked.json: ${Object.keys(checked).length} quoted lines found`);
if (missing.length) { console.log(missing.join('\n')); process.exitCode = 1; }
