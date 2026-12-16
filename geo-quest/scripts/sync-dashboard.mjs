#!/usr/bin/env node
// Builds public/data/dashboard.json: markets, rates, inflation, jobs, oil and the world's largest economies.
// Sources (all free): FRED (public CSV; FRED_KEY optional), World Bank (incl. Quarterly External Debt Statistics),
// BIS central bank policy rates, UN Comtrade (public preview: top traded goods and petroleum partners),
// EIA (US petroleum trade; needs the EIA_KEY secret).
// Run: node scripts/sync-dashboard.mjs   (the nightly workflow runs it after the Wikidata sync)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public/data/dashboard.json');
const UA = 'GeoQuestStudyApp/0.1 (personal flashcard app)';
const today = new Date();
const iso = d => d.toISOString().slice(0, 10);

async function get(url, as = 'text') {
  for (let a = 1; a <= 4; a++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) return as === 'json' ? r.json() : r.text(); console.warn(`  ${r.status} ${url.slice(0, 90)}`); }
    catch (e) { console.warn(`  ${e.message} ${url.slice(0, 90)}`); }
    await new Promise(res => setTimeout(res, 4000 * a));
  }
  return null;
}

/** A FRED series as [{date, value}] (missing days dropped). */
const MAX_YEARS = 80; // "as far back as the source goes"
async function fred(id, years = MAX_YEARS) {
  const from = new Date(today); from.setFullYear(from.getFullYear() - years);
  if (process.env.FRED_KEY) {
    const j = await get(`https://api.stlouisfed.org/fred/series/observations?series_id=${id}&observation_start=${iso(from)}&file_type=json&api_key=${process.env.FRED_KEY}`, 'json');
    if (j?.observations) return j.observations.filter(o => o.value !== '.').map(o => ({ date: o.date, value: +o.value }));
  }
  const csv = await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=${iso(from)}`);
  if (!csv) return null;
  return csv.trim().split('\n').slice(1).map(l => l.split(',')).filter(([, v]) => v && v !== '.').map(([d, v]) => ({ date: d, value: +v }));
}
const onOrBefore = (s, date) => { let best = null; for (const x of s) { if (x.date <= date) best = x; else break; } return best; };
const back = (date, { days = 0, months = 0, years = 0 }) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() - years); d.setUTCMonth(d.getUTCMonth() - months); d.setUTCDate(d.getUTCDate() - days); return iso(d); };

/** History for charts: daily for the last year, weekly for the four years before, monthly before that (keeps decades small). [[date, value], …] */
function hist(s) {
  if (!s?.length) return [];
  const last = s.at(-1).date, cutDay = back(last, { years: 1 }), cutWeek = back(last, { years: 5 });
  const out = []; let lastKey = null;
  for (const x of s) {
    if (x.date >= cutDay) { out.push([x.date, x.value]); continue; }
    const key = x.date >= cutWeek ? 'w' + Math.floor(Date.parse(x.date) / (7 * 864e5)) : 'm' + x.date.slice(0, 7);
    if (key !== lastKey) { out.push([x.date, x.value]); lastKey = key; }
  }
  return out;
}
/** CSV line → fields (handles quoted fields with commas, as in the BIS titles). */
function csvSplit(line) { const out = []; let cur = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
/** Latest value and its change over the usual windows. 'pct' for prices, 'pp' (percentage points) for rates. */
function changes(s, mode) {
  const last = s.at(-1), prevDay = s.at(-2);
  const ch = ref => (ref == null ? null : mode === 'pct' ? +((100 * (last.value - ref.value)) / ref.value).toFixed(2) : +(last.value - ref.value).toFixed(2));
  return {
    value: last.value, asOf: last.date,
    d1: ch(prevDay), m1: ch(onOrBefore(s, back(last.date, { months: 1 }))), m3: ch(onOrBefore(s, back(last.date, { months: 3 }))),
    ytd: ch(onOrBefore(s, `${+last.date.slice(0, 4) - 1}-12-31`)), y1: ch(onOrBefore(s, back(last.date, { days: 365 }))), y5: ch(onOrBefore(s, back(last.date, { years: 5 }))),
  };
}
/** Year-over-year % change of a monthly index (CPI, PCE…): latest and the month before. */
function yoy(s) {
  const at = i => { const x = s[i]; const ref = onOrBefore(s, back(x.date, { years: 1 })); return ref ? +((100 * (x.value - ref.value)) / ref.value).toFixed(1) : null; };
  return { value: at(s.length - 1), prev: at(s.length - 2), asOf: s.at(-1).date };
}

const sections = [];
// FAST MODE (release alerts): ONLY=inflation,producer,jobs,growth,rates,treasury,markets refreshes just those cards (all FRED, about a
// minute) and merges them into the existing file, so a fresh CPI or jobs number is on the dashboard minutes after it is released.
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = (...ids) => !ONLY || ids.some(i => ONLY.has(i));
const PARTNER = { USA: 'United States', 'Russian Federation': 'Russia', 'Rep. of Korea': 'South Korea', 'Türkiye': 'Türkiye', 'United Rep. of Tanzania': 'Tanzania', 'China, Hong Kong SAR': 'Hong Kong', 'Viet Nam': 'Vietnam', 'Iran (Islamic Rep. of)': 'Iran', 'Bolivarian Rep. of Venezuela': 'Venezuela', 'United Kingdom': 'United Kingdom', 'Dem. Rep. of the Congo': 'DR Congo' };
// EIA uses ISO alpha-3 codes for partner countries.
const COUNTRY3 = { CAN: 'Canada', MEX: 'Mexico', VEN: 'Venezuela', BRA: 'Brazil', GUY: 'Guyana', SAU: 'Saudi Arabia', IRQ: 'Iraq', COL: 'Colombia', ECU: 'Ecuador', NGA: 'Nigeria', NLD: 'Netherlands', JPN: 'Japan', CHN: 'China', KOR: 'South Korea', IND: 'India', GBR: 'United Kingdom', FRA: 'France', DEU: 'Germany', ITA: 'Italy', ESP: 'Spain', SGP: 'Singapore', PAN: 'Panama', CHL: 'Chile', PER: 'Peru', ARG: 'Argentina', TWN: 'Taiwan', THA: 'Thailand', NOR: 'Norway', RUS: 'Russia', KWT: 'Kuwait', ARE: 'United Arab Emirates', LBY: 'Libya', AGO: 'Angola', DZA: 'Algeria', GTM: 'Guatemala', DOM: 'Dominican Republic', BHS: 'Bahamas', TTO: 'Trinidad and Tobago', JAM: 'Jamaica', HND: 'Honduras', SLV: 'El Salvador', CRI: 'Costa Rica', NIC: 'Nicaragua', CUW: 'Curaçao', ABW: 'Aruba', VIR: 'US Virgin Islands', PRI: 'Puerto Rico', BEL: 'Belgium', TUR: 'Türkiye', ISR: 'Israel', EGY: 'Egypt', AUS: 'Australia', NZL: 'New Zealand', VNM: 'Vietnam', IDN: 'Indonesia', MYS: 'Malaysia', PHL: 'Philippines', KAZ: 'Kazakhstan', GAB: 'Gabon', CMR: 'Cameroon', GNQ: 'Equatorial Guinea', COG: 'Republic of the Congo', TCD: 'Chad', GHA: 'Ghana', SEN: 'Senegal', CIV: 'Ivory Coast', MAR: 'Morocco', TUN: 'Tunisia', POL: 'Poland', SWE: 'Sweden', DNK: 'Denmark', FIN: 'Finland', PRT: 'Portugal', GRC: 'Greece', IRL: 'Ireland', CHE: 'Switzerland', AUT: 'Austria', URY: 'Uruguay', PRY: 'Paraguay', BOL: 'Bolivia', HTI: 'Haiti', BRB: 'Barbados', BMU: 'Bermuda', CYM: 'Cayman Islands', SUR: 'Suriname', LCA: 'Saint Lucia', GRD: 'Grenada', ATG: 'Antigua and Barbuda', VCT: 'Saint Vincent', KNA: 'Saint Kitts and Nevis', DMA: 'Dominica', BLZ: 'Belize' };
async function series(rows, mode, years) {
  const out = [];
  for (const [id, name, unit] of rows) {
    const s = await fred(id, years);
    if (!s?.length) { out.push({ id, name, unit, missing: true }); continue; }
    out.push({ id, name, unit, ...changes(s, mode), hist: hist(s) });
  }
  return out;
}

/** Yahoo Finance chart data (free, no key): stock indexes, gold, copper, single stocks. Returns {meta, pts:[{ts, value}]} or null. */
async function yahoo(sym, range, interval = '1d') {
  const j = await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}`, 'json');
  const r = j?.chart?.result?.[0];
  if (!r?.timestamp) return null;
  const close = r.indicators.quote[0].close;
  return { meta: r.meta, pts: r.timestamp.map((ts, i) => ({ ts, value: close[i] })).filter(x => x.value != null) };
}
/** Daily closes as [{date, value}] on the exchange's own calendar (one per day; the last bar wins). */
const yahooDaily = y => { const m = new Map(); for (const x of y.pts) m.set(new Date((x.ts + (y.meta.gmtoffset ?? 0)) * 1000).toISOString().slice(0, 10), x.value); return [...m].map(([date, value]) => ({ date, value })); };
/** Price rows with the usual 1D…5Y changes, from Yahoo symbols. */
async function yahooRows(rows) {
  const out = [];
  for (const [sym, id, name, unit] of rows) {
    const y = await yahoo(sym, 'max', '1d');
    if (!y) { out.push({ id, name, unit, missing: true }); continue; }
    const s = yahooDaily(y);
    out.push({ id, name, unit, ...changes(s, 'pct'), hist: hist(s) });
  }
  return out;
}
/** A FRED series as one "latest, previous, a year ago" row for the level tables. transform 'diff' = change since the month before; scale divides. */
async function levelRows(rows, years = MAX_YEARS) {
  const out = [];
  for (const [id, name, unit, opt = {}] of rows) {
    let s = await fred(id, years);
    if (!s?.length) { out.push({ id, name, unit, missing: true }); continue; }
    if (opt.transform === 'diff') s = s.slice(1).map((x, i) => ({ date: x.date, value: x.value - s[i].value }));
    if (opt.scale) s = s.map(x => ({ date: x.date, value: x.value * opt.scale }));
    const last = s.at(-1), ya = onOrBefore(s, back(last.date, { days: 365 }));
    out.push({ id, name, unit, value: +last.value.toFixed(3), prev: s.length > 1 ? +s.at(-2).value.toFixed(3) : null, yearAgo: ya && ya !== last ? +ya.value.toFixed(3) : null, asOf: last.date, note: opt.note, hist: hist(s) });
  }
  return out;
}
/** Year-on-year % row from a monthly index: latest, month before, and the history for the chart. */
async function yoyRow(id, name) {
  const s = await fred(id);
  if (!s?.length) return { id, name, missing: true };
  const yh = s.map(x => { const ref = onOrBefore(s, back(x.date, { years: 1 })); return ref && ref.date < x.date ? [x.date, +((100 * (x.value - ref.value)) / ref.value).toFixed(2)] : null; }).filter(Boolean);
  return { id, name, unit: '% y/y', ...yoy(s), hist: hist(yh.map(([d, v]) => ({ date: d, value: v }))) };
}

console.log('Markets…');
if (on('markets')) sections.push({ id: 'markets', title: 'Markets', mode: 'pct', source: 'FRED (S&P Dow Jones Indices, Nasdaq, Cboe)',
  rows: await series([['SP500', 'S&P 500', ''], ['DJIA', 'Dow Jones', ''], ['NASDAQCOM', 'Nasdaq', ''], ['VIXCLS', 'VIX', '']], 'pct') });
console.log('Oil…');
if (on('oil')) sections.push({ id: 'oil', title: 'Oil', mode: 'pct', source: 'FRED (US Energy Information Administration)',
  rows: await series([['DCOILWTICO', 'WTI crude', '$/barrel'], ['DCOILBRENTEU', 'Brent crude', '$/barrel']], 'pct') });
console.log('Treasury yields…');
if (on('treasury')) sections.push({ id: 'treasury', title: 'US Treasury yields', mode: 'pp', source: 'FRED (US Treasury)', note: 'Changes are in percentage points.',
  rows: await series([['DGS1MO', '1 month', '%'], ['DGS1', '1 year', '%'], ['DGS2', '2 years', '%'], ['DGS5', '5 years', '%'], ['DGS10', '10 years', '%'], ['DGS30', '30 years', '%']], 'pp') });
console.log('Policy rates…');
if (on('rates')) sections.push({ id: 'rates', title: 'Policy & money-market rates', mode: 'pp', source: 'FRED (Federal Reserve, NY Fed, ECB)', note: 'Changes are in percentage points.',
  rows: await series([['DFF', 'Fed funds (effective)', '%'], ['SOFR', 'SOFR', '%'], ['ECBDFR', 'ECB deposit rate', '%'], ['ECBMRRFR', 'ECB main refi rate', '%'],
    ['MORTGAGE30US', '30-year mortgage', '%'], ['MORTGAGE15US', '15-year mortgage', '%']], 'pp') });

console.log('Inflation & jobs…');
const infl = [];
if (on('inflation', 'producer')) for (const [id, name] of [['CPIAUCSL', 'CPI (headline)'], ['CPILFESL', 'Core CPI (excl. food & energy)'], ['PCEPI', 'PCE prices (headline)'], ['PCEPILFE', 'Core PCE (the Fed\'s 2% target)']]) {
  const s = await fred(id);
  const yh = s?.length ? s.map((x, i) => { const ref = onOrBefore(s, back(x.date, { years: 1 })); return ref && ref.date < x.date ? [x.date, +((100 * (x.value - ref.value)) / ref.value).toFixed(2)] : null; }).filter(Boolean) : [];
  infl.push(s?.length ? { id, name, unit: '% y/y', ...yoy(s), hist: yh } : { id, name, missing: true });
}
if (infl.length) sections.push({ id: 'inflation', title: 'US inflation', kind: 'yoy', source: 'FRED (BLS, BEA)', rows: infl });
const jobs = [];
if (on('jobs')) { const s = await fred('UNRATE'); if (s?.length) jobs.push({ id: 'UNRATE', name: 'Unemployment rate', unit: '%', value: s.at(-1).value, prev: s.at(-2).value, asOf: s.at(-1).date, hist: s.map(x => [x.date, x.value]) }); }
if (on('jobs')) { const s = await fred('CES0500000003', 3); if (s?.length) jobs.push({ id: 'CES0500000003', name: 'Average hourly earnings, total private', unit: '$', value: s.at(-1).value, prev: s.at(-2).value, asOf: s.at(-1).date, yoy: yoy(s).value }); }
if (jobs.length) sections.push({ id: 'jobs', title: 'US jobs', kind: 'monthly', source: 'FRED (BLS)', rows: jobs });

// ---- producer prices vs consumer prices: are producers still passing costs on? ----
console.log('Producer prices…');
if (on('producer')) {
  const ppi = await yoyRow('PPIFIS', 'PPI, final demand'), core = await yoyRow('PPICOR', 'Core PPI (excl. food, energy, trade)');
  const cpi = infl.find(r => r.id === 'CPIAUCSL');
  const rows = [ppi, core, cpi ? { ...cpi, name: 'CPI (consumers)' } : { id: 'CPIAUCSL', name: 'CPI (consumers)', missing: true }];
  if (!ppi.missing && cpi && !cpi.missing) {
    const cpiBy = Object.fromEntries(cpi.hist.map(([d, v]) => [d, v]));
    const gap = ppi.hist.filter(([d]) => cpiBy[d] != null).map(([d, v]) => [d, +(v - cpiBy[d]).toFixed(2)]);
    if (gap.length > 1) rows.push({ id: 'GAP', name: 'Gap: producer minus consumer inflation', unit: 'pp', value: gap.at(-1)[1], prev: gap.at(-2)[1], asOf: gap.at(-1)[0], hist: gap });
  }
  sections.push({ id: 'producer', title: 'Producer prices vs consumer prices', kind: 'yoy', source: 'FRED (BLS producer price index, consumer price index)',
    note: 'Producer prices are what businesses charge each other. When they rise faster than consumer prices (a positive gap), firms are absorbing costs and margins are squeezed, or consumer prices are likely to catch up. A negative gap means producers are not passing everything on, or are earning fatter margins.', rows });
}

// ---- growth, jobs and sentiment ----
console.log('Growth & sentiment…');
if (on('growth')) sections.push({ id: 'growth', title: 'Growth, jobs and sentiment', kind: 'level', source: 'FRED (BEA, BLS, Department of Labor, University of Michigan)',
  rows: await levelRows([['A191RL1Q225SBEA', 'Real GDP growth, annualized', '%'], ['PAYEMS', 'Jobs added in the month', 'k', { transform: 'diff' }], ['ICSA', 'New jobless claims (weekly)', 'k', { scale: 0.001 }],
    ['JTSJOL', 'Job openings', 'k'], ['UMCSENT', 'Consumer sentiment (Michigan)', 'index']]) });

if (ONLY) { // fast mode ends here: merge what was refreshed into the existing file and stop
  const old = JSON.parse(readFileSync(OUT, 'utf8'));
  for (const n of sections) { const i = old.sections.findIndex(x => x.id === n.id); if (i >= 0) old.sections[i] = n; else old.sections.push(n); }
  old.updated = new Date().toISOString();
  writeFileSync(OUT, JSON.stringify(old) + '\n');
  console.log(`Fast refresh: ${sections.map(x => x.id).join(', ')}`);
  process.exit(0);
}

// ---- household and consumer credit ----
console.log('Credit…');
sections.push({ id: 'credit', title: 'Consumer credit', kind: 'level', source: 'FRED (Federal Reserve G.19 consumer credit, charge-off and delinquency rates)',
  note: 'Delinquency = share of loan balances 30+ days past due at commercial banks. Watch delinquencies and card rates together: rising rates plus rising missed payments is how stress starts in household budgets.',
  rows: await levelRows([['TOTALSL', 'Total consumer credit owed', '$bn', { scale: 0.001 }], ['REVOLSL', 'Revolving credit (mostly cards)', '$bn', { scale: 0.001 }],
    ['DRCCLACBS', 'Credit card delinquency rate', '%'], ['DRCLACBS', 'All consumer loans delinquency rate', '%'], ['TERMCBCCALLNS', 'Interest rate on credit card balances', '%'], ['TDSP', 'Household debt payments, share of income', '%']]) });

// ---- housing ----
console.log('Housing…');
sections.push({ id: 'housing', title: 'Home prices', kind: 'yoy', source: 'FRED (S&P CoreLogic Case-Shiller national index)', rows: [await yoyRow('CSUSHPINSA', 'Home prices (Case-Shiller national)')] });

// ---- stress and conditions: where a banker looks first ----
console.log('Financial stress…');
sections.push({ id: 'stress', title: 'Financial stress and expectations', kind: 'level', source: 'FRED (ICE BofA indexes, Treasury, Chicago Fed)',
  note: 'Credit spreads = the extra interest companies pay over Treasuries; they widen when lenders get nervous. A negative yield-curve reading (10 year minus 2 year) has preceded most US recessions. NFCI above 0 means tighter-than-average financial conditions.',
  rows: await levelRows([['BAMLH0A0HYM2', 'High-yield (junk) bond spread', '%'], ['BAMLC0A0CM', 'Investment-grade bond spread', '%'], ['T10Y2Y', 'Yield curve: 10-year minus 2-year', '%'],
    ['NFCI', 'Financial conditions (Chicago Fed NFCI)', 'index'], ['T10YIE', 'Expected inflation, next 10 years (market)', '%']]) });

// ---- liquidity and the government's books ----
console.log('Liquidity & fiscal…');
sections.push({ id: 'liquidity', title: 'Fed balance sheet and government finances', kind: 'level', source: 'FRED (Federal Reserve, Treasury, OMB)',
  rows: await levelRows([['WALCL', 'Fed balance sheet (assets)', '$bn', { scale: 0.001 }], ['RRPONTSYD', 'Overnight reverse repo (cash parked at the Fed)', '$bn'],
    ['GFDEGDQ188S', 'Federal debt, share of GDP', '%'], ['FYFSGDA188S', 'Federal deficit (−) or surplus, share of GDP (fiscal year)', '%'], ['FYOIGDA188S', 'Federal interest cost, share of GDP (fiscal year)', '%']]) });

// ---- the dollar, world stocks, metals and other markets ----
console.log('Dollar, world stocks, commodities…');
sections.push({ id: 'fx', title: 'The dollar and currencies', mode: 'pct', source: 'FRED (Federal Reserve H.10)', note: 'Daily rates published weekly with a lag. Broad dollar index rising = a stronger dollar against trading partners.',
  rows: await series([['DTWEXBGS', 'US dollar index (broad)', ''], ['DEXUSEU', 'Euro ($ per €)', '$'], ['DEXJPUS', 'Japanese yen per $', '¥'], ['DEXCHUS', 'Chinese yuan per $', '¥']], 'pct') });
sections.push({ id: 'worldstocks', title: 'Stock markets around the world', mode: 'pct', source: 'Yahoo Finance (index levels, local currency)',
  rows: await yahooRows([['^N225', 'N225', 'Nikkei 225 (Japan)', ''], ['^STOXX50E', 'STOXX50E', 'Euro Stoxx 50 (Europe)', ''], ['^FTSE', 'FTSE', 'FTSE 100 (UK)', ''], ['^GDAXI', 'GDAXI', 'DAX (Germany)', ''],
    ['000001.SS', 'SSEC', 'Shanghai Composite (China)', ''], ['^HSI', 'HSI', 'Hang Seng (Hong Kong)', ''], ['^BSESN', 'BSESN', 'Sensex (India)', '']]) });
sections.push({ id: 'commodities', title: 'Metals, gas and bitcoin', mode: 'pct', source: 'Yahoo Finance (futures); FRED (Henry Hub natural gas, Coinbase bitcoin)', note: 'Gold = fear and inflation hedge; copper = global factory demand ("Dr. Copper").',
  rows: [...(await yahooRows([['GC=F', 'GOLD', 'Gold', '$/oz'], ['HG=F', 'COPPER', 'Copper', '$/lb']])), ...(await series([['DHHNGSP', 'Natural gas (Henry Hub)', '$/mmBtu'], ['CBBTCUSD', 'Bitcoin', '$']], 'pct'))] });

let topIso = [], topNames = {}, topGdp = {}, popSection = null, iso2Of = {}, unAnnual = {};
console.log('World Bank…');
{
  const meta = await get('https://api.worldbank.org/v2/country?format=json&per_page=400', 'json');
  const real = new Set((meta?.[1] ?? []).filter(c => c.region?.id !== 'NA').map(c => c.id));
  const latest = async ind => {
    const j = await get(`https://api.worldbank.org/v2/country/all/indicator/${ind}?format=json&per_page=20000&mrnev=1`, 'json');
    return Object.fromEntries((j?.[1] ?? []).filter(r => r.value != null).map(r => [r.countryiso3code, { value: r.value, year: r.date, name: r.country.value }]));
  };
  const gdp = await latest('NY.GDP.MKTP.CD');
  const top = Object.entries(gdp).filter(([k]) => real.has(k)).sort((a, b) => b[1].value - a[1].value).slice(0, 10).map(([k]) => k);
  const [pc, pop, un] = [await latest('NY.GDP.PCAP.CD'), await latest('SP.POP.TOTL'), await latest('SL.UEM.TOTL.ZS')];
  unAnnual = un;
  // Gross external debt (all sectors), quarterly, from the World Bank's Quarterly External Debt Statistics.
  const debtJ = await get(`https://api.worldbank.org/v2/country/${top.join(';')}/indicator/DT.DOD.DECT.CD.AR.US?source=22&format=json&mrnev=1&per_page=50`, 'json');
  const debt = Object.fromEntries((debtJ?.[1] ?? []).filter(r => r.value != null).map(r => [r.countryiso3code, { value: r.value, year: r.date }]));
  // Total debt of the non-financial sector, split by who owes it (BIS total credit statistics): government,
  // households, companies. US$ billions and % of GDP, latest quarter.
  const iso2 = Object.fromEntries((meta?.[1] ?? []).map(c => [c.id, c.iso2Code]));
  const tcCsv = await get(`https://stats.bis.org/api/v2/data/dataflow/BIS/WS_TC/2.0/Q.${top.map(k => iso2[k]).join('+')}.G+H+N.A.M+N.770+USD.A?startPeriod=${today.getFullYear() - 3}-01-01&format=csv`);
  const tc = {};
  if (tcCsv) {
    const lines = tcCsv.trim().split('\n'), head = csvSplit(lines[0]);
    const ix = k => head.indexOf(k);
    for (const l of lines.slice(1)) {
      const c = csvSplit(l); if (c[ix('OBS_VALUE')] === '' || !isFinite(+c[ix('OBS_VALUE')])) continue;
      const key = [c[ix('BORROWERS_CTY')], c[ix('TC_BORROWERS')], c[ix('UNIT_TYPE')], c[ix('VALUATION')]].join('|');
      const prev = tc[key]; if (!prev || c[ix('TIME_PERIOD')] > prev.q) tc[key] = { q: c[ix('TIME_PERIOD')], v: +c[ix('OBS_VALUE')] };
    }
  }
  // Government debt is reported at nominal value, households and companies at market value; take what exists.
  const pick = (cty, sector, unit) => tc[[cty, sector, unit, sector === 'G' ? 'N' : 'M'].join('|')] ?? tc[[cty, sector, unit, sector === 'G' ? 'M' : 'N'].join('|')] ?? null;
  const totalDebt = Object.fromEntries(top.map(k => {
    const c2 = iso2[k];
    const parts = ['G', 'H', 'N'].map(sct => ({ usd: pick(c2, sct, 'USD'), pct: pick(c2, sct, '770') }));
    if (parts.some(p => !p.usd || !p.pct)) return [k, null];
    return [k, { quarter: parts[0].usd.q, government: parts[0].usd.v * 1e9, households: parts[1].usd.v * 1e9, companies: parts[2].usd.v * 1e9,
      governmentPct: parts[0].pct.v, householdsPct: parts[1].pct.v, companiesPct: parts[2].pct.v }];
  }));
  // The US federal debt as the Treasury reports it daily ("Debt to the Penny"): the headline ~$40 trillion figure.
  let usFederal = null;
  {
    const from = back(iso(today), { years: 1, days: 7 });
    const j = await get(`https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?filter=record_date:gte:${from}&sort=record_date&page[size]=400`, 'json');
    const d = (j?.data ?? []).map(x => ({ date: x.record_date, total: +x.tot_pub_debt_out_amt, public: +x.debt_held_public_amt, intragov: +x.intragov_hold_amt }));
    if (d.length) { const last = d.at(-1); usFederal = { ...last, yearAgo: d[0].total, yearAgoDate: d[0].date }; }
  }
  sections.push({ id: 'world', title: "The world's 10 largest economies", kind: 'table', source: 'World Bank (World Development Indicators; Quarterly External Debt Statistics); total debt: BIS total credit statistics; unemployment is the ILO modelled estimate',
    world: { population: pop.WLD ?? null, gdp: gdp.WLD ?? null }, usFederal,
    rows: top.map(k => ({ iso3: k, name: PARTNER[gdp[k].name] ?? gdp[k].name, gdp: gdp[k], gdpPerCapita: pc[k] ?? null, population: pop[k] ?? null, unemployment: un[k] ?? null,
      externalDebt: debt[k] ?? null, totalDebt: totalDebt[k] ?? null, debtToGdp: debt[k] ? +((100 * debt[k].value) / gdp[k].value).toFixed(0) : null })) });
  // Population: the world and the 10 most populous countries (with annual growth).
  const growth = await latest('SP.POP.GROW');
  const popTop = Object.entries(pop).filter(([k]) => real.has(k)).sort((a, b) => b[1].value - a[1].value).slice(0, 10).map(([k]) => k);
  popSection = { id: 'population', title: 'Population', kind: 'population', source: 'World Bank (World Development Indicators)',
    world: pop.WLD ? { ...pop.WLD, growth: growth.WLD?.value ?? null } : null,
    rows: popTop.map(k => ({ iso3: k, name: PARTNER[pop[k].name] ?? pop[k].name, value: pop[k].value, year: pop[k].year, growth: growth[k]?.value ?? null, share: pop.WLD ? +((100 * pop[k].value) / pop.WLD.value).toFixed(1) : null })) };
  iso2Of = iso2;
  topGdp = Object.fromEntries(top.map(k => [k, gdp[k].value]));
  topIso = top; topNames = Object.fromEntries(top.map(k => [k, PARTNER[gdp[k].name] ?? gdp[k].name]));
}

if (popSection) sections.push(popSection);

// ---- inflation and unemployment in the 10 largest economies ----
console.log('Inflation & unemployment abroad…');
{
  // Consumer prices, year on year, monthly (BIS long CPI series: covers China, India and Russia too).
  const csv = await get(`https://stats.bis.org/api/v2/data/dataflow/BIS/WS_LONG_CPI/1.0/M.${topIso.map(k => iso2Of[k]).join('+')}.771?startPeriod=${today.getFullYear() - 70}-01&format=csv`);
  const by = {};
  if (csv) {
    const lines = csv.trim().split('\n'), head = csvSplit(lines[0]);
    const iA = head.indexOf('REF_AREA'), iT = head.indexOf('TIME_PERIOD'), iV = head.indexOf('OBS_VALUE');
    for (const l of lines.slice(1)) { const c = csvSplit(l); if (c[iV] !== '' && isFinite(+c[iV])) (by[c[iA]] ??= []).push([`${c[iT]}-01`, +(+c[iV]).toFixed(2)]); }
  }
  sections.push({ id: 'intlInflation', title: 'Inflation in the largest economies', kind: 'yoy', source: 'Bank for International Settlements (consumer prices, year on year)',
    rows: topIso.map(k => { const h = (by[iso2Of[k]] ?? []).sort((a, b) => a[0].localeCompare(b[0])); return h.length ? { id: k, name: topNames[k], unit: '% y/y', value: h.at(-1)[1], prev: h.at(-2)?.[1] ?? null, asOf: h.at(-1)[0], hist: h } : { id: k, name: topNames[k], missing: true }; }) });
  // Unemployment: monthly, harmonised (OECD via FRED) where it exists; the World Bank's annual ILO estimate otherwise.
  const rows = [];
  for (const k of topIso) {
    const id = k === 'USA' ? 'UNRATE' : `LRHUTTTT${iso2Of[k]}M156S`;
    const s = await fred(id);
    if (s?.length && s.at(-1).date >= `${today.getFullYear() - 1}`) rows.push({ id: k, name: topNames[k], unit: '%', value: s.at(-1).value, prev: s.at(-2)?.value ?? null, asOf: s.at(-1).date, hist: s.map(x => [x.date, x.value]) });
    else if (unAnnual[k]) rows.push({ id: k, name: topNames[k], unit: '%', value: +unAnnual[k].value.toFixed(1), asOf: `${unAnnual[k].year}`, annual: true });
    else rows.push({ id: k, name: topNames[k], missing: true });
  }
  sections.push({ id: 'intlJobs', title: 'Unemployment in the largest economies', kind: 'unemployment', source: 'OECD harmonised unemployment rates (via FRED); World Bank / ILO annual estimates where no monthly series exists', rows });
}

// ---- the world's most valuable listed companies (Wikipedia's quarterly list, from exchange data) ----
console.log('Largest companies…');
{
  let section = null;
  const j = await get('https://en.wikipedia.org/w/api.php?action=parse&format=json&prop=wikitext&page=List_of_public_corporations_by_market_capitalization', 'json').catch(() => null);
  const text = j?.parse?.wikitext?.['*'] ?? '';
  const start = text.indexOf('== Publicly traded companies');
  const yearM = /===\s*(\d{4})\s*===/.exec(text.slice(start));
  if (start >= 0 && yearM) {
    const year = yearM[1];
    const body = text.slice(start + yearM.index);
    const asOf = /\{\{as of\|(\d{4})\|(\d{1,2})\|(\d{1,2})/i.exec(body);
    const table = body.slice(body.indexOf('{|'), body.indexOf('|}'));
    const quarters = [...table.matchAll(/colspan="2"\s*\|\s*(First|Second|Third|Fourth) quarter/g)].filter(m => !/<!--[^>]*$/.test(table.slice(0, m.index))).map(m => `Q${['First', 'Second', 'Third', 'Fourth'].indexOf(m[1]) + 1} ${year}`); // skips a commented-out column
    const clean = x => x.replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '');
    const companies = {};
    for (const row of table.split(/\n\|-/).slice(1)) {
      const cells = clean(row).split('\n').filter(l => /^\|(?![-}+])/.test(l)).map(l => l.slice(1).trim());
      if (!/^\d+$/.test(cells[0] ?? '')) continue;
      const rank = +cells[0];
      for (let q = 0; q < quarters.length; q++) {
        const flag = /\{\{flagicon\|([^}|]+)/.exec(cells[1 + q * 2] ?? '')?.[1];
        const cell = cells[2 + q * 2] ?? '';
        const nm = /^(?:\[\[(?:[^|\]]*\|)?([^\]]+)\]\]|([^<{[]+))/.exec(cell);
        const val = /(\d[\d,]*(?:\.\d+)?)\s*$/.exec(cell.replace(/<br\s*\/?>/g, ' ').replace(/\{\{[^}]*\}\}/g, ' ').trim());
        if (!nm || !val) continue;
        const name = (nm[1] ?? nm[2]).trim();
        const c = (companies[name] ??= { name, country: PARTNER[flag] ?? (flag === 'United States' ? 'United States' : flag) ?? null, values: {}, ranks: {} });
        c.values[quarters[q]] = +val[1].replace(/,/g, '') * 1e9; c.ranks[quarters[q]] = rank;
      }
    }
    const latest = quarters.at(-1);
    const rows = Object.values(companies).filter(c => c.ranks[latest]).sort((a, b) => a.ranks[latest] - b.ranks[latest]);
    if (rows.length >= 5) section = { id: 'companies', title: 'Most valuable listed companies', kind: 'companies', source: "Wikipedia's quarterly list of public corporations by market capitalization (from CompaniesMarketCap.com exchange data)",
      quarters, latest, asOf: asOf ? `${asOf[1]}-${asOf[2].padStart(2, '0')}-${asOf[3].padStart(2, '0')}` : null, rows: Object.values(companies).sort((a, b) => (a.ranks[latest] ?? 99) - (b.ranks[latest] ?? 99)) };
  }
  // Quarterly figures: if Wikipedia didn't answer tonight, keep the last good copy.
  if (!section) try { section = JSON.parse(readFileSync(OUT, 'utf8')).sections.find(x => x.id === 'companies') ?? null; } catch { /* none */ }
  // Share-price history for the line-chart view: 5 years of daily closes plus the last session in 5-minute steps (that is
  // what shows a dip "over the day"). Prices are in each company's own listing currency; the chart shows % change only.
  if (section) {
    const TICKERS = { Nvidia: 'NVDA', Apple: 'AAPL', Alphabet: 'GOOGL', Microsoft: 'MSFT', Amazon: 'AMZN', TSMC: 'TSM', SpaceX: 'SPCX', Meta: 'META', Broadcom: 'AVGO', Tesla: 'TSLA', 'Berkshire Hathaway': 'BRK-B', Samsung: '005930.KS',
      'Saudi Aramco': '2222.SR', Walmart: 'WMT', 'JPMorgan Chase': 'JPM', Visa: 'V', 'Eli Lilly': 'LLY', Oracle: 'ORCL', Tencent: '0700.HK', 'Eli Lilly and Company': 'LLY' };
    let prev = {}; try { prev = JSON.parse(readFileSync(OUT, 'utf8')).sections.find(x => x.id === 'companies')?.prices ?? {}; } catch { /* first run */ }
    const prices = {};
    for (const c of section.rows) {
      const sym = TICKERS[c.name]; if (!sym) continue;
      const [d, i] = [await yahoo(sym, 'max', '1d'), await yahoo(sym, '1d', '5m')];
      if (!d) { if (prev[c.name]) prices[c.name] = prev[c.name]; continue; } // keep last night's if Yahoo didn't answer
      const intra = i?.pts?.length ? [[new Date((i.pts[0].ts - 300) * 1000).toISOString(), +(i.meta.chartPreviousClose ?? i.pts[0].value).toFixed(2)], ...i.pts.map(p => [new Date(p.ts * 1000).toISOString(), +p.value.toFixed(2)])] : [];
      prices[c.name] = { symbol: sym, currency: d.meta.currency, last: d.meta.regularMarketPrice, hist: hist(yahooDaily(d)).map(([x, v]) => [x, +v.toFixed(2)]), intraday: intra };
    }
    section.prices = prices;
    sections.push(section);
  }
}

// ---- central bank policy rates (BIS) ----
console.log('Policy rates (BIS)…');
{
  const areas = { US: 'United States (Fed)', XM: 'Euro area (ECB)', CN: 'China (PBoC)', JP: 'Japan (BoJ)', GB: 'United Kingdom (BoE)', IN: 'India (RBI)', CA: 'Canada (BoC)', RU: 'Russia (CBR)', BR: 'Brazil (BCB)', KR: 'South Korea (BoK)' };
  const from = new Date(today); from.setFullYear(from.getFullYear() - 45); // central bank rates: back to 1980s where the BIS has them
  const csv = await get(`https://stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/D.${Object.keys(areas).join('+')}?startPeriod=${iso(from)}&format=csv`);
  const by = {};
  if (csv) {
    const lines = csv.trim().split('\n'), head = csvSplit(lines[0]);
    const iA = head.indexOf('REF_AREA'), iT = head.indexOf('TIME_PERIOD'), iV = head.indexOf('OBS_VALUE');
    for (const l of lines.slice(1)) { const c = csvSplit(l); if (c[iV] !== '' && isFinite(+c[iV]) && /^\d{4}-\d\d-\d\d$/.test(c[iT])) (by[c[iA]] ??= []).push({ date: c[iT], value: +c[iV] }); }
  }
  const rows = Object.entries(areas).map(([a, name]) => {
    const s = (by[a] ?? []).sort((x, y) => x.date.localeCompare(y.date));
    if (!s.length) return { id: a, name, missing: true };
    const last = s.at(-1);
    let i = s.length - 1; while (i > 0 && s[i - 1].value === last.value) i--;
    const yearAgo = onOrBefore(s, back(last.date, { years: 1 }));
    // History: only the days the rate changed (plus the ends), which is all a step chart needs.
    const steps = s.filter((x, j) => j === 0 || j === s.length - 1 || x.value !== s[j - 1].value).map(x => [x.date, x.value]);
    return { id: a, name, value: last.value, asOf: last.date, since: i > 0 ? s[i].date : null, from: i > 0 ? s[i - 1].value : null, y1: yearAgo ? +(last.value - yearAgo.value).toFixed(2) : null, hist: steps };
  });
  sections.push({ id: 'cbpol', title: 'Central bank policy rates', kind: 'policy', source: 'Bank for International Settlements (central bank policy rates)', rows });
}

// ---- US petroleum trade (EIA) ----
const EIA = process.env.EIA_KEY ?? process.env.EIA_API_KEY;
console.log('US petroleum (EIA)…');
if (EIA) {
  const eia = (path, q) => get(`https://api.eia.gov/v2/${path}?api_key=${EIA}&${q}`, 'json');
  // Weekly totals: imports, exports, net imports of crude oil and petroleum products (thousand barrels a day).
  const weekly = [];
  for (const [id, name] of [['WTTIMUS2', 'Gross imports'], ['WTTEXUS2', 'Gross exports'], ['WTTNTUS2', 'Net imports']]) {
    const j = await eia(`seriesid/PET.${id}.W`, 'length=1700'); // ~30 years of weeks
    const d = (j?.response?.data ?? []).map(x => ({ date: x.period, value: +x.value })).sort((a, b) => a.date.localeCompare(b.date));
    if (!d.length) { weekly.push({ id, name, missing: true }); continue; }
    const last = d.at(-1), yr = onOrBefore(d, back(last.date, { days: 364 }));
    const avg4 = d.slice(-4).reduce((a, x) => a + x.value, 0) / Math.min(4, d.length);
    weekly.push({ id, name, unit: 'thousand barrels/day', value: last.value, asOf: last.date, avg4: Math.round(avg4), y1: yr ? Math.round(last.value - yr.value) : null, hist: d.map(x => [x.date, x.value]) });
  }
  // Monthly partners: where US imports come from and where exports go (per-day series, countries only).
  const partners = async (route) => {
    const j = await eia(`petroleum/move/${route}/data/`, 'frequency=monthly&data[0]=value&facets[product][]=EP00&sort[0][column]=period&sort[0][direction]=desc&length=600');
    const d = (j?.response?.data ?? []).filter(x => x.units === 'MBBL/D');
    const period = d[0]?.period;
    const rows = d.filter(x => x.period === period);
    const total = rows.find(x => x.duoarea === 'NUS-Z00')?.value;
    const countries = rows.filter(x => /^NUS-N/.test(x.duoarea) && x.value != null).sort((a, b) => b.value - a.value).slice(0, 5)
      .map(x => ({ name: x['area-name'].length === 3 ? COUNTRY3[x['area-name']] ?? x['area-name'] : x['area-name'], value: +x.value, share: total ? +((100 * x.value) / total).toFixed(1) : null }));
    return { period, total: total != null ? +total : null, countries };
  };
  const imp = await partners('impcus'), exp = await partners('expc');
  sections.push({ id: 'petroleum', title: 'US petroleum trade', kind: 'petroleum', source: 'US Energy Information Administration (crude oil and petroleum products)', weekly, imports: imp, exports: exp });
} else {
  sections.push({ id: 'petroleum', title: 'US petroleum trade', kind: 'pending', source: 'US Energy Information Administration',
    note: 'Needs the EIA_KEY secret (a free key from eia.gov/opendata) for the nightly job.' });
}

// ---- what the largest economies trade (UN Comtrade public preview; annual) ----
// A country report: totals and balance, what it sells and buys (4-digit products, grouped into sectors), who it trades with,
// five-plus years of goods trade (World Bank), and petroleum partners. The preview allows one year and 500 rows a call, so
// products are asked for by heading inside the country's biggest chapters instead of "everything".
console.log('Trade (UN Comtrade)…');
{
  const ref = await get('https://comtradeapi.un.org/files/v1/app/reference/Reporters.json', 'json');
  const codeOf = Object.fromEntries((ref?.results ?? []).filter(r => r.reporterCodeIsoAlpha3 && !r.isGroup && !r.entryExpiredDate).map(r => [r.reporterCodeIsoAlpha3, r.reporterCode])); // current codes only (USA 842, not 841)
  const hsRef = await get('https://comtradeapi.un.org/files/v1/app/reference/HS.json', 'json');
  const headingsOf = {}; // chapter "27" -> ["2701", "2702", …]
  for (const r of hsRef?.results ?? []) if (/^\d{4}$/.test(r.id)) (headingsOf[r.id.slice(0, 2)] ??= []).push(r.id);
  const pause = () => new Promise(r => setTimeout(r, 5000)); // the public preview is rate-limited (429s at ~1/s)
  const comtrade = async (q) => { await pause(); const j = await get(`https://comtradeapi.un.org/public/v1/preview/C/A/HS?${q}&includeDesc=true`, 'json'); return j?.data ?? []; };

  // Sectors: the way IMF, WTO and OECD trade notes group goods. By HS chapter, with computers moved in with electronics.
  const sectorOfChapter = n => n <= 24 ? 'Food & agriculture' : n <= 26 ? 'Ores & minerals' : n === 27 ? 'Oil, gas & coal' : n <= 29 ? 'Chemicals' : n === 30 ? 'Pharmaceuticals' : n <= 38 ? 'Chemicals'
    : n <= 40 ? 'Plastics & rubber' : n <= 43 ? 'Textiles, clothing & footwear' : n <= 49 ? 'Wood & paper' : n <= 67 ? 'Textiles, clothing & footwear' : n <= 70 ? 'Other manufactures' : n === 71 ? 'Precious metals & gems'
    : n <= 83 ? 'Metals' : n === 84 ? 'Machinery' : n === 85 ? 'Electronics & computers' : n <= 89 ? 'Vehicles, aircraft & ships' : n <= 92 ? 'Medical & precision instruments' : 'Other manufactures';
  const sectorOfHeading = h => (h === '8471' || h === '8473' ? 'Electronics & computers' : sectorOfChapter(+h.slice(0, 2)));
  // Plain names for the headings that top most lists; anything else falls back to the official wording, shortened.
  const N4 = { '2709': 'Crude oil', '2710': 'Refined petroleum (gasoline, diesel, jet fuel)', '2711': 'Natural gas & LNG', '2701': 'Coal', '2716': 'Electricity', '8471': 'Computers & servers', '8473': 'Computer parts', '8517': 'Smartphones & telecom equipment', '8542': 'Semiconductors (chips)', '8541': 'Diodes, transistors & solar cells',
    '8507': 'Batteries', '8525': 'Cameras & broadcast equipment', '8528': 'Monitors & TVs', '8504': 'Transformers & power supplies', '8536': 'Switches & connectors', '8544': 'Cables & wire', '8443': 'Printers', '8486': 'Chip-making machinery', '8703': 'Cars', '8704': 'Trucks', '8708': 'Car parts', '8702': 'Buses', '8711': 'Motorcycles', '8802': 'Aircraft & spacecraft', '8803': 'Aircraft parts',
    '8411': 'Jet engines & turbines', '8481': 'Valves & taps', '8413': 'Pumps', '8431': 'Parts for cranes & diggers', '8429': 'Bulldozers & diggers', '8479': 'Industrial machines (other)', '8483': 'Gears & shafts', '8482': 'Ball bearings', '8409': 'Engine parts', '8407': 'Piston engines', '8418': 'Refrigerators & freezers', '8415': 'Air conditioners', '8450': 'Washing machines',
    '3004': 'Medicines (packaged)', '3002': 'Vaccines & blood products', '3003': 'Medicines (bulk)', '3006': 'Pharmaceutical goods (other)', '9018': 'Medical instruments', '9021': 'Orthopedic & implants', '9027': 'Lab instruments', '9013': 'Lasers & LCD panels', '9031': 'Measuring instruments', '9032': 'Control instruments', '7108': 'Gold', '7102': 'Diamonds', '7113': 'Jewelry', '7115': 'Precious-metal articles',
    '7110': 'Platinum & palladium', '2601': 'Iron ore', '2603': 'Copper ore', '2606': 'Aluminum ore (bauxite)', '7207': 'Semi-finished steel', '7208': 'Flat steel', '7210': 'Coated flat steel', '7306': 'Steel pipes', '7601': 'Aluminum', '7403': 'Refined copper', '7404': 'Copper scrap', '7502': 'Nickel', '7202': 'Ferroalloys', '7326': 'Steel articles (other)',
    '1201': 'Soybeans', '1001': 'Wheat', '1005': 'Corn', '1006': 'Rice', '0201': 'Beef (fresh)', '0202': 'Beef (frozen)', '0207': 'Poultry', '0203': 'Pork', '0306': 'Shellfish (frozen)', '0304': 'Fish fillets', '0303': 'Fish (frozen)', '0901': 'Coffee', '1801': 'Cocoa', '1701': 'Sugar', '1511': 'Palm oil', '1507': 'Soybean oil', '2204': 'Wine', '2208': 'Spirits', '2203': 'Beer', '2402': 'Cigarettes', '0805': 'Citrus fruit', '0803': 'Bananas', '0802': 'Nuts', '0810': 'Berries & fruit', '2304': 'Soy meal (animal feed)', '2309': 'Animal feed', '2106': 'Food preparations', '0406': 'Cheese',
    '3901': 'Plastics: polyethylene', '3902': 'Plastics: polypropylene', '3907': 'Plastics: polyesters', '3920': 'Plastic sheets & film', '3923': 'Plastic packaging', '3926': 'Plastic articles', '4011': 'Tires', '4001': 'Natural rubber', '3808': 'Pesticides', '3105': 'Fertilizers', '3102': 'Nitrogen fertilizers', '3104': 'Potash fertilizers', '2933': 'Organic chemicals (heterocyclic)', '2902': 'Hydrocarbons', '2905': 'Alcohols', '3304': 'Cosmetics', '3305': 'Hair products', '3307': 'Perfumes & toiletries', '3402': 'Detergents',
    '6109': 'T-shirts', '6110': 'Sweaters', '6203': "Men's suits & trousers", '6204': "Women's suits & dresses", '6205': "Men's shirts", '6206': "Women's blouses", '6201': "Men's coats", '6202': "Women's coats", '6403': 'Leather footwear', '6402': 'Rubber & plastic footwear', '6404': 'Textile footwear', '6404': 'Sneakers & textile shoes', '6115': 'Socks & hosiery', '6104': "Women's knitwear", '6105': "Men's knit shirts", '6403': 'Leather shoes',
    '9403': 'Furniture', '9401': 'Seats', '9404': 'Bedding & mattresses', '9405': 'Lighting', '9503': 'Toys', '9504': 'Games & video-game consoles', '9506': 'Sports equipment', '4407': 'Sawn wood', '4403': 'Logs', '4703': 'Wood pulp', '4802': 'Paper', '4819': 'Cartons & boxes', '7005': 'Glass', '6907': 'Ceramic tiles', '9706': 'Antiques', '9701': 'Paintings', '8710': 'Tanks & military vehicles', '9306': 'Bombs & ammunition' };
  const clean = d => d.replace(/^\d+\s*-\s*/, '').replace(/;.*$/, '').replace(/,? (and|or) (parts|articles|products) (thereof|of their distillation).*$/i, '').replace(/\s*\(.*?\)/g, '').slice(0, 60);
  const REGIONS = /areas|n\.e\.s|nes\b|bunkers|free zones|other asia|unspecified|special categories|not elsewhere|world/i;
  const partnerName = d => PARTNER[d] ?? d;
  const year0 = today.getFullYear();

  // Five-plus years of goods exports and imports, in dollars, from the World Bank (the preview serves one year a call).
  const wbTrade = {};
  for (const [ind, key] of [['TX.VAL.MRCH.CD.WT', 'exports'], ['TM.VAL.MRCH.CD.WT', 'imports']]) {
    const j = await get(`https://api.worldbank.org/v2/country/${topIso.join(';')}/indicator/${ind}?format=json&per_page=2000&date=1995:${year0}`, 'json');
    for (const r of j?.[1] ?? []) if (r.value != null) ((wbTrade[r.countryiso3code] ??= {})[r.date] ??= {})[key] = r.value;
  }
  const trendOf = iso3 => Object.entries(wbTrade[iso3] ?? {}).filter(([, v]) => v.exports != null && v.imports != null).sort((a, b) => a[0].localeCompare(b[0])).map(([y, v]) => ({ year: +y, exports: v.exports, imports: v.imports }));

  let prevTrade = []; try { prevTrade = JSON.parse(readFileSync(OUT, 'utf8')).sections.find(x => x.id === 'trade')?.countries ?? []; } catch { /* first run */ }
  const countries = [];
  for (const iso3 of topIso) {
    const code = codeOf[iso3]; if (!code) continue;
    const trend = trendOf(iso3).length ? trendOf(iso3) : (prevTrade.find(x => x.iso3 === iso3)?.trend ?? []); // the World Bank is sometimes down: keep last night's
    let year = null, chapters = [];
    for (const y of [year0 - 1, year0 - 2, year0 - 3]) {
      const rows = await comtrade(`reporterCode=${code}&period=${y}&partnerCode=0&flowCode=X,M&cmdCode=AG2`);
      if (rows.some(r => r.flowCode === 'X') && rows.some(r => r.flowCode === 'M')) { chapters = rows; year = y; break; }
    }
    if (!year) { countries.push({ iso3, name: topNames[iso3], missing: true, trend, note: iso3 === 'RUS' ? 'Russia has not published customs data since 2022; only the World Bank trade totals below are available.' : 'No recent figures reported.' }); continue; }
    const side = flow => {
      const rows = chapters.filter(r => r.flowCode === flow && r.cmdCode !== '99' && /^\d\d$/.test(r.cmdCode) && r.primaryValue > 0);
      const total = rows.reduce((a, r) => a + r.primaryValue, 0);
      const sector = {}; for (const r of rows) { const k = sectorOfChapter(+r.cmdCode); sector[k] = (sector[k] ?? 0) + r.primaryValue; }
      return { rows, total, sector, topChapters: [...rows].sort((a, b) => b.primaryValue - a.primaryValue).slice(0, 6).map(r => r.cmdCode) };
    };
    const [sx, sm] = [side('X'), side('M')];
    // Products: every heading inside the six biggest chapters of either side, one call for both directions.
    const wanted = [...new Set([...sx.topChapters, ...sm.topChapters].flatMap(c => headingsOf[c] ?? []))];
    const heads = wanted.length ? await comtrade(`reporterCode=${code}&period=${year}&partnerCode=0&flowCode=X,M&cmdCode=${wanted.join(',')}`) : [];
    const products = {}, sectors = {};
    for (const [flow, s, label] of [['X', sx, 'exports'], ['M', sm, 'imports']]) {
      const hs4 = heads.filter(r => r.flowCode === flow && r.primaryValue > 0);
      // Computers (8471, 8473) sit in the machinery chapter but are electronics: move them across.
      const sector = { ...s.sector };
      for (const r of hs4) if (sectorOfHeading(r.cmdCode) !== sectorOfChapter(+r.cmdCode.slice(0, 2))) { const from = sectorOfChapter(+r.cmdCode.slice(0, 2)), to = sectorOfHeading(r.cmdCode); sector[from] = (sector[from] ?? 0) - r.primaryValue; sector[to] = (sector[to] ?? 0) + r.primaryValue; }
      products[label] = hs4.sort((a, b) => b.primaryValue - a.primaryValue).slice(0, 10).map(r => ({ code: r.cmdCode, name: N4[r.cmdCode] ?? clean(r.cmdDesc ?? r.cmdCode), sector: sectorOfHeading(r.cmdCode), value: r.primaryValue, share: +((100 * r.primaryValue) / s.total).toFixed(1) }));
      sectors[label] = Object.entries(sector).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value, share: +((100 * value) / s.total).toFixed(1) }));
    }
    // Partners: the top eight countries by value, as a share of all goods.
    const partners = {};
    for (const [flow, label] of [['X', 'exports'], ['M', 'imports']]) {
      const rows = await comtrade(`reporterCode=${code}&period=${year}&flowCode=${flow}&cmdCode=TOTAL`);
      const tot = rows.find(r => r.partnerCode === 0)?.primaryValue ?? (flow === 'X' ? sx.total : sm.total);
      partners[label] = rows.filter(r => r.partnerCode !== 0 && r.partnerDesc && !REGIONS.test(r.partnerDesc)).sort((a, b) => b.primaryValue - a.primaryValue).slice(0, 8)
        .map(r => ({ name: partnerName(r.partnerDesc), value: r.primaryValue, share: tot ? +((100 * r.primaryValue) / tot).toFixed(1) : null }));
    }
    // Petroleum (HS 2709 crude + 2710 refined) partners, same year.
    const oil = async flow => {
      const rows = await comtrade(`reporterCode=${code}&period=${year}&flowCode=${flow}&cmdCode=2709,2710`);
      const byP = {}; let tot = 0;
      for (const r of rows) { if (r.partnerCode === 0) { tot += r.primaryValue; continue; } if (r.partnerDesc && !REGIONS.test(r.partnerDesc)) { const n = partnerName(r.partnerDesc); byP[n] = (byP[n] ?? 0) + r.primaryValue; } }
      return Object.entries(byP).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value, share: tot ? +((100 * value) / tot).toFixed(1) : null }));
    };
    countries.push({ iso3, name: topNames[iso3], year, totals: { exports: sx.total, imports: sm.total, balance: sx.total - sm.total, gdp: topGdp[iso3] ?? null }, products, sectors, partners, trend, oilFrom: await oil('M'), oilTo: await oil('X') });
  }
  // Annual figures: if a country couldn't be fetched tonight (rate limits), keep last night's.
  try {
    const prev = JSON.parse(readFileSync(OUT, 'utf8')).sections.find(x => x.id === 'trade')?.countries ?? [];
    countries.forEach((c, i) => { if (c.missing && c.iso3 !== 'RUS') { const p = prev.find(x => x.iso3 === c.iso3 && !x.missing && x.products); if (p) countries[i] = p; } });
  } catch { /* first run */ }
  sections.push({ id: 'trade', title: 'What the largest economies trade', kind: 'trade', source: 'UN Comtrade (annual, goods only; products = HS 4-digit headings, grouped into sectors); World Bank (trade over time)', countries });
}

writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString(), sections }) + '\n'); // compact: it holds chart history
const missing = sections.flatMap(s => s.rows ?? []).filter(r => r.missing).map(r => r.id);
console.log(`Wrote ${OUT}${missing.length ? ` (missing: ${missing.join(', ')})` : ''}`);
