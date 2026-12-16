#!/usr/bin/env node
// The Monday briefing: the week in numbers, what was released since the last briefing, where the economy stands, and a
// technocratic read of it all. Built from public/data/dashboard.json (refreshed nightly). Writes one report JSON for
// scripts/send-email.mjs; remembers what it has already reported in data/report-snapshot.json.
//   node scripts/weekly-report.mjs [--out=DIR] [--dry-run]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { analysis, bigNumber, change, FOOTER, layout, loadDash, n, paras, parasText, shortDay, sgn, table, tint, weeklyNotes } from './lib/report.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SNAP = join(ROOT, 'data/report-snapshot.json');
const arg = k => process.argv.find(a => a === `--${k}` || a.startsWith(`--${k}=`))?.split('=')[1] ?? (process.argv.includes(`--${k}`) ? true : null);
const OUT = arg('out') || join(tmpdir(), 'reports'), DRY = !!arg('dry-run');
const L = loadDash(join(ROOT, 'public/data/dashboard.json'));
const snap = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, 'utf8')) : {};

const colored = (txt, v, goodUp) => `<span style="${tint(v, goodUp)}">${txt}</span>`;
// Weekly moves: [label, section, id, mode, decimals, suffix, goodUp]
const MOVES = [
  ['S&P 500', 'markets', 'SP500', 'pct', 0], ['Dow Jones', 'markets', 'DJIA', 'pct', 0], ['Nasdaq', 'markets', 'NASDAQCOM', 'pct', 0], ['VIX (fear gauge)', 'markets', 'VIXCLS', 'abs', 1, false],
  ['Nikkei 225', 'worldstocks', 'N225', 'pct', 0], ['Euro Stoxx 50', 'worldstocks', 'STOXX50E', 'pct', 0], ['FTSE 100', 'worldstocks', 'FTSE', 'pct', 0], ['DAX', 'worldstocks', 'GDAXI', 'pct', 0], ['Shanghai', 'worldstocks', 'SSEC', 'pct', 0], ['Hang Seng', 'worldstocks', 'HSI', 'pct', 0], ['Sensex', 'worldstocks', 'BSESN', 'pct', 0],
  ['2-year Treasury', 'treasury', 'DGS2', 'abs', 2, null], ['10-year Treasury', 'treasury', 'DGS10', 'abs', 2, null], ['30-year Treasury', 'treasury', 'DGS30', 'abs', 2, null], ['30-year mortgage', 'rates', 'MORTGAGE30US', 'abs', 2, false],
  ['Junk-bond spread', 'stress', 'BAMLH0A0HYM2', 'abs', 2, false], ['Investment-grade spread', 'stress', 'BAMLC0A0CM', 'abs', 2, false], ['Yield curve 10y−2y', 'stress', 'T10Y2Y', 'abs', 2, true],
  ['US dollar index', 'fx', 'DTWEXBGS', 'pct', 1, null], ['Gold', 'commodities', 'GOLD', 'pct', 0, null], ['Copper', 'commodities', 'COPPER', 'pct', 2, true], ['WTI crude', 'oil', 'DCOILWTICO', 'pct', 1, null], ['Brent crude', 'oil', 'DCOILBRENTEU', 'pct', 1, null], ['Bitcoin', 'commodities', 'CBBTCUSD', 'pct', 0, true],
];
const moveRows = MOVES.map(([label, sec, id, mode, dp, goodUp = true]) => {
  const r = L.get(sec, id); if (!r?.hist?.length) return null;
  const ch = change(r, 7, mode);
  return [label, n(r.hist.at(-1)[1], dp), goodUp === null || ch == null ? sgn(ch, mode === 'pct' ? 1 : 2, mode === 'pct' ? '%' : '') : colored(sgn(ch, mode === 'pct' ? 1 : 2, mode === 'pct' ? '%' : ''), ch, goodUp)];
}).filter(Boolean);

// Companies: last five trading days.
const co = L.by.companies?.prices ?? {};
const coRows = Object.entries(co).map(([name, p]) => { const ch = p.hist.length > 6 ? (100 * (p.hist.at(-1)[1] - p.hist.at(-6)[1])) / p.hist.at(-6)[1] : null; return ch == null ? null : [name, sgn(ch, 1, '%')]; }).filter(Boolean);

// Macro: what the economy shows now, and what is new since the last briefing.
const MACRO = [['inflation', 'CPIAUCSL', 'CPI, year over year', '%'], ['inflation', 'CPILFESL', 'Core CPI', '%'], ['inflation', 'PCEPILFE', 'Core PCE (Fed goal 2%)', '%'], ['producer', 'PPIFIS', 'Producer prices', '%'], ['producer', 'GAP', 'Producer minus consumer inflation', ' pt'],
  ['jobs', 'UNRATE', 'Unemployment rate', '%'], ['growth', 'PAYEMS', 'Jobs added, month', 'k'], ['growth', 'ICSA', 'Jobless claims, week', 'k'], ['growth', 'A191RL1Q225SBEA', 'Real GDP growth, annualized', '%'], ['growth', 'UMCSENT', 'Consumer sentiment', ''],
  ['credit', 'DRCCLACBS', 'Card delinquency rate', '%'], ['credit', 'TERMCBCCALLNS', 'Card interest rate', '%'], ['housing', 'CSUSHPINSA', 'Home prices, year over year', '%'], ['liquidity', 'GFDEGDQ188S', 'Federal debt, share of GDP', '%']];
const fmtMacro = (v, u) => (v == null ? '–' : u === '%' ? n(v, 1) + '%' : u === ' pt' ? sgn(v, 1, ' pt') : u === 'k' ? n(v, 0) + 'k' : n(v, 1));
const macroRows = [], newRows = [];
for (const [sec, id, label, u] of MACRO) {
  const r = L.get(sec, id); if (!r) continue;
  const key = `${sec}/${id}`;
  macroRows.push([label, fmtMacro(r.value, u), fmtMacro(r.prev, u), r.asOf ? shortDay(r.asOf) : '']);
  if (snap[key] && r.asOf && r.asOf > snap[key]) newRows.push([label, fmtMacro(r.value, u), `prior ${fmtMacro(r.prev, u)}`]);
  snap[key] = r.asOf ?? snap[key];
}
const first = !Object.keys(JSON.parse(existsSync(SNAP) ? readFileSync(SNAP, 'utf8') : '{}')).length;

const facts = { moves: Object.fromEntries(moveRows.map(r => [r[0], r.slice(1).map(x => String(x).replace(/<[^>]+>/g, ''))])), macro: macroRows, releasedSinceLastBriefing: newRows, companies: coRows };
const a = await analysis('weekly economic briefing', facts, weeklyNotes(L));
const sp = L.get('markets', 'SP500'), t10 = L.get('treasury', 'DGS10');
const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
const { html, text } = layout({
  title: 'Weekly economic briefing', sub: `${today} · what changed, where things stand, and what it means`, footer: FOOTER + (a.by === 'claude' ? ' Analysis written by Claude from these numbers.' : ''),
  headline: bigNumber('S&P 500 this week', sgn(change(sp, 7, 'pct'), 1, '%'), `10-year Treasury ${n(t10?.value, 2)}% (${sgn(change(t10, 7, 'abs'), 2)} pt) · dashboard data as of ${L.d.updated.slice(0, 10)}`),
  sections: [
    { h: 'The read', html: paras(a.paragraphs), text: parasText(a.paragraphs) },
    { h: first ? 'Latest releases' : 'Released since the last briefing', html: newRows.length ? table(['', 'Latest', ''], newRows) : '<p style="font-size:13px;color:#667">No new monthly or quarterly data since the last briefing.</p>', text: newRows.map(r => r.join(' ')).join('\n') || 'None.' },
    { h: 'The week in markets', html: table(['', 'Level', 'Week'], moveRows), text: moveRows.map(r => r.join(' ').replace(/<[^>]+>/g, '')).join('\n') },
    { h: 'Where the economy stands', html: table(['', 'Latest', 'Before', 'As of'], macroRows), text: macroRows.map(r => r.join(' | ')).join('\n') },
    ...(coRows.length ? [{ h: 'The most valuable companies, last five trading days', html: table(['', 'Change'], coRows), text: coRows.map(r => r.join(' ')).join('\n') }] : []),
  ],
});
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, `weekly-${Date.now()}.json`), JSON.stringify({ kind: 'weekly', subject: `Weekly briefing, ${today}: S&P ${sgn(change(sp, 7, 'pct'), 1, '%')}, 10-year ${n(t10?.value, 2)}%`, html, text }));
console.log(`Wrote the weekly report to ${OUT}${a.by === 'claude' ? ' (analysis by Claude)' : ' (rules-based analysis)'}`);
if (!DRY) writeFileSync(SNAP, JSON.stringify(snap, null, 2) + '\n');
