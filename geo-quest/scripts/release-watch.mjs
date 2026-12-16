#!/usr/bin/env node
// Watches for the big US data releases and acts the moment one lands:
//   CPI (consumer prices), PPI (producer prices), the jobs report, and the Fed's FOMC statement.
// For each NEW release it (1) refreshes just the dashboard cards it touches (fast mode of sync-dashboard.mjs, about a minute),
// (2) writes a flash report (the numbers, then what they say) as JSON for scripts/send-email.mjs, and (3) remembers it in
// data/release-state.json so it fires once. Run every few minutes by .github/workflows/geo-quest-release-watch.yml.
//
//   node scripts/release-watch.mjs                 normal run
//   node scripts/release-watch.mjs --seed          remember what is already out (no reports): do this once
//   node scripts/release-watch.mjs --force=cpi     pretend CPI just came out (cpi | ppi | jobs | fomc), for testing; add --dry-run to keep state untouched
//   --out=DIR    where the reports go (default: reports/ in the temp folder)
// Detection uses FRED (BLS numbers usually appear there within minutes) and the Fed's own press-release feed. FRED_KEY is
// optional; BLS_KEY is not used yet.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { analysis, bigNumber, cpiNotes, esc, fomcNotes, FOOTER, jobsNotes, layout, loadDash, monthName, n, paras, parasText, ppiNotes, sgn, table } from './lib/report.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STATE = join(ROOT, 'data/release-state.json');
const DASH = join(ROOT, 'public/data/dashboard.json');
const arg = k => process.argv.find(a => a === `--${k}` || a.startsWith(`--${k}=`))?.split('=')[1] ?? (process.argv.includes(`--${k}`) ? true : null);
const OUT = arg('out') || join(tmpdir(), 'reports');
const DRY = !!arg('dry-run'), SEED = !!arg('seed'), FORCE = arg('force');
const UA = 'GeoQuestStudyApp/0.1 (personal flashcard app)';

async function get(url, as = 'text') {
  for (let a = 1; a <= 3; a++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) return as === 'json' ? r.json() : r.text(); }
    catch { /* retry */ }
    await new Promise(res => setTimeout(res, 2000 * a));
  }
  return null;
}
/** A FRED series, oldest first: [{date, value}]. */
async function fred(id, years = 3) {
  const from = new Date(Date.now() - years * 365.25 * 864e5).toISOString().slice(0, 10);
  const csv = await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=${from}`);
  if (!csv) return null;
  return csv.trim().split('\n').slice(1).map(l => l.split(',')).filter(([, v]) => v && v !== '.').map(([d, v]) => ({ date: d, value: +v }));
}
const mm = s => (s.length > 1 ? (100 * (s.at(-1).value - s.at(-2).value)) / s.at(-2).value : null);
const yoyAt = (s, i) => (i >= 12 ? (100 * (s[i].value - s[i - 12].value)) / s[i - 12].value : null);

let state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
const reports = [];

// ---- what is out right now ----
const cur = {};
const [cpi, core, ppi, ppiCore, pay, un, earn] = await Promise.all(['CPIAUCSL', 'CPILFESL', 'PPIFIS', 'PPICOR', 'PAYEMS', 'UNRATE', 'CES0500000003'].map(id => fred(id)));
cur.cpi = cpi?.at(-1)?.date ?? null; cur.ppi = ppi?.at(-1)?.date ?? null; cur.jobs = pay?.at(-1)?.date ?? null;
// The Fed's press-release feed: the newest "FOMC statement" item.
let fomcItem = null;
{
  const xml = await get('https://www.federalreserve.gov/feeds/press_monetary.xml');
  for (const m of (xml ?? '').matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = /<title>([\s\S]*?)<\/title>/.exec(m[1])?.[1].trim() ?? '', link = /<link><!\[CDATA\[(.*?)\]\]>/.exec(m[1])?.[1], when = /<pubDate><!\[CDATA\[(.*?)\]\]>/.exec(m[1])?.[1];
    if (/FOMC statement/i.test(title) && link) { fomcItem = { title, link, when: when ? new Date(when).toISOString() : null }; break; }
  }
}
cur.fomc = fomcItem?.link ?? null;

if (SEED) { writeFileSync(STATE, JSON.stringify(cur, null, 2) + '\n'); console.log('Seeded', cur); process.exit(0); }

const isNew = k => FORCE === k || !!(cur[k] && state[k] && cur[k] > state[k]); // a missing state never fires: run --seed once first
const fresh = ['cpi', 'ppi', 'jobs', 'fomc'].filter(isNew);
console.log(`Latest: ${JSON.stringify(cur)}; remembered: ${JSON.stringify(state)}; new: ${fresh.join(', ') || 'none'}`);
if (!fresh.length) process.exit(0);

// ---- refresh the cards these releases touch (fast mode), then read the dashboard ----
const ONLY = { cpi: 'inflation,producer', ppi: 'producer', jobs: 'jobs,growth', fomc: 'rates,treasury' };
if (!DRY || arg('refresh')) {
  const only = [...new Set(fresh.flatMap(k => ONLY[k].split(',')))].join(',');
  const r = spawnSync('node', [join(ROOT, 'scripts/sync-dashboard.mjs')], { env: { ...process.env, ONLY: only }, stdio: 'inherit', timeout: 10 * 60e3 });
  if (r.status !== 0) console.warn('Fast refresh failed; the report uses the numbers on the dashboard already.');
}
const L = loadDash(DASH);
const dff = L.get('rates', 'DFF')?.value ?? null, corePce = L.get('inflation', 'PCEPILFE')?.value ?? null, cpiYoyDash = L.get('inflation', 'CPIAUCSL')?.value ?? null, unrateDash = L.get('jobs', 'UNRATE')?.value ?? null;
const link = '<p style="font-size:12px;color:#667">Open the Dashboard in Intelligence Quest for the charts and history.</p>';

async function emit(kind, subject, title, sub, headline, tableHtml, tableText, notes, facts) {
  const a = await analysis(kind, facts, notes);
  const { html, text } = layout({ title, sub, headline, footer: FOOTER + (a.by === 'claude' ? ' Analysis written by Claude from these numbers.' : ''),
    sections: [{ h: 'The numbers', html: tableHtml, text: tableText }, { h: 'What it says', html: paras(a.paragraphs) + link, text: parasText(a.paragraphs) }] });
  reports.push({ kind, subject, html, text });
}
const stamp = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York' }) + ' ET';

if (fresh.includes('cpi') && cpi?.length > 13) {
  const i = cpi.length - 1, ci = core.length - 1;
  const f = { month: cpi.at(-1).date, mm: mm(cpi), yoy: yoyAt(cpi, i), yoyPrev: yoyAt(cpi, i - 1), coreMm: mm(core), coreYoy: yoyAt(core, ci), coreYoyPrev: yoyAt(core, ci - 1), dff, corePce };
  const rows = [['Headline CPI', sgn(f.mm, 1, '%'), n(f.yoy, 1) + '%', n(f.yoyPrev, 1) + '%'], ['Core CPI', sgn(f.coreMm, 1, '%'), n(f.coreYoy, 1) + '%', n(f.coreYoyPrev, 1) + '%']];
  const verb = +f.yoy.toFixed(1) < +f.yoyPrev.toFixed(1) ? 'cooler' : +f.yoy.toFixed(1) > +f.yoyPrev.toFixed(1) ? 'hotter' : 'unchanged';
  await emit('cpi', `CPI ${monthName(f.month)}: ${n(f.yoy, 1)}% (${verb}), core ${n(f.coreYoy, 1)}%`, `Consumer prices, ${monthName(f.month)}`, `Bureau of Labor Statistics release · picked up ${stamp}`,
    bigNumber('Headline CPI, year over year', n(f.yoy, 1) + '%', `${sgn(f.mm, 1, '%')} on the month · core ${n(f.coreYoy, 1)}% year over year`),
    table(['', 'Month', 'Year', 'Year, prior month'], rows), rows.map(r => r.join(' | ')).join('\n'), cpiNotes(f), f);
}
if (fresh.includes('ppi') && ppi?.length > 13) {
  const i = ppi.length - 1, pi = ppiCore.length - 1;
  const f = { month: ppi.at(-1).date, mm: mm(ppi), yoy: yoyAt(ppi, i), yoyPrev: yoyAt(ppi, i - 1), coreYoy: yoyAt(ppiCore, pi), cpiYoy: cpiYoyDash };
  const rows = [['PPI final demand', sgn(f.mm, 1, '%'), n(f.yoy, 1) + '%', n(f.yoyPrev, 1) + '%'], ['Core PPI', '', n(f.coreYoy, 1) + '%', ''], ['CPI (for comparison)', '', n(f.cpiYoy, 1) + '%', '']];
  await emit('ppi', `PPI ${monthName(f.month)}: ${n(f.yoy, 1)}% y/y vs CPI ${n(f.cpiYoy, 1)}%`, `Producer prices, ${monthName(f.month)}`, `Bureau of Labor Statistics release · picked up ${stamp}`,
    bigNumber('Producer prices, year over year', n(f.yoy, 1) + '%', `${sgn(f.mm, 1, '%')} on the month · gap to CPI ${sgn(f.yoy - f.cpiYoy, 1)} points`),
    table(['', 'Month', 'Year', 'Year, prior month'], rows), rows.map(r => r.join(' | ')).join('\n'), ppiNotes(f), f);
}
if (fresh.includes('jobs') && pay?.length > 4) {
  const d = pay.map((x, i) => (i ? x.value - pay[i - 1].value : null)).filter(v => v != null);
  const f = { month: pay.at(-1).date, change: d.at(-1), changePrev: d.at(-2), avg3: (d.at(-1) + d.at(-2) + d.at(-3)) / 3, unrate: un.at(-1).value, unratePrev: un.at(-2).value, earnYoy: earn?.length > 12 ? yoyAt(earn, earn.length - 1) : null, cpiYoy: cpiYoyDash };
  const rows = [['Jobs added', sgn(f.change, 0, 'k'), sgn(f.changePrev, 0, 'k'), sgn(f.avg3, 0, 'k')], ['Unemployment rate', n(f.unrate, 1) + '%', n(f.unratePrev, 1) + '%', ''], ['Hourly earnings, year', n(f.earnYoy, 1) + '%', '', '']];
  await emit('jobs', `Jobs ${monthName(f.month)}: ${sgn(f.change, 0, 'k')}, unemployment ${n(f.unrate, 1)}%`, `Jobs report, ${monthName(f.month)}`, `Bureau of Labor Statistics release · picked up ${stamp}`,
    bigNumber('Jobs added', sgn(f.change, 0, 'k'), `Unemployment ${n(f.unrate, 1)}% (was ${n(f.unratePrev, 1)}%) · 3-month average ${sgn(f.avg3, 0, 'k')}`),
    table(['', 'Latest', 'Prior month', '3-month avg'], rows), rows.map(r => r.join(' | ')).join('\n'), jobsNotes(f), f);
}
if (fresh.includes('fomc') && fomcItem) {
  let decision = null;
  const html = await get(fomcItem.link);
  if (html) {
    const txt = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ');
    decision = /The Committee decided to[^.]*\./i.exec(txt)?.[0]?.trim() ?? null;
  }
  const f = { decision, dff, cpiYoy: cpiYoyDash, corePce, unrate: unrateDash, link: fomcItem.link };
  const short = decision ? (/lower/i.test(decision) ? 'cut' : /raise/i.test(decision) ? 'hike' : /maintain/i.test(decision) ? 'hold' : 'statement') : 'statement';
  await emit('fomc', `Fed ${short}: ${decision ? decision.slice(0, 120) : 'FOMC statement released'}`, 'Federal Reserve: FOMC statement', `Federal Reserve press release · picked up ${stamp}`,
    bigNumber('Fed decision', short === 'cut' ? 'Rates cut' : short === 'hike' ? 'Rates raised' : short === 'hold' ? 'Rates unchanged' : 'Statement out', decision ?? 'See the full statement'),
    `<p style="font-size:14px"><a href="${esc(fomcItem.link)}">Read the full statement</a></p>`, fomcItem.link, fomcNotes(f), f);
}

mkdirSync(OUT, { recursive: true });
for (const r of reports) writeFileSync(join(OUT, `${r.kind}-${Date.now()}.json`), JSON.stringify(r));
console.log(`Wrote ${reports.length} report(s) to ${OUT}`);
if (!DRY) writeFileSync(STATE, JSON.stringify({ ...state, ...Object.fromEntries(fresh.map(k => [k, cur[k]])) }, null, 2) + '\n');
