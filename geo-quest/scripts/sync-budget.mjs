#!/usr/bin/env node
// Builds data/budget.json: the latest full fiscal year of the US federal budget, for the budget chart and the cards
// built from it (src/budget.ts). Sources, all free and keyless:
//   Treasury Fiscal Data (api.fiscaldata.treasury.gov): the Monthly Treasury Statement's Table 9 (receipts by source and
//     outlays by budget function, fiscal year to date: the September record is the full year), Debt to the Penny (debt
//     held by the public and intragovernmental, at year end and today), and the Daily Treasury Statement's debt subject
//     to limit (the statutory limit).
//   FRED (BEA's nominal GDP, quarterly, annual rate): GDP for the fiscal year is the average of its four quarters.
// The `split` block (mandatory vs. discretionary) is written by hand: Treasury doesn't classify outlays that way, CBO does.
// This script never touches it. A failing source keeps the last good copy of that part (GUIDELINES §6).
// Run: node scripts/sync-budget.mjs   (the nightly workflow runs it)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data/budget.json');
const API = 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service';
const UA = 'GeoQuestStudyApp/0.1 (personal flashcard app)';

async function get(url, as = 'json') {
  for (let a = 1; a <= 4; a++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) return as === 'json' ? r.json() : r.text(); console.warn(`  ${r.status} ${url.slice(0, 100)}`); }
    catch (e) { console.warn(`  ${e.message} ${url.slice(0, 100)}`); }
    await new Promise(res => setTimeout(res, 4000 * a));
  }
  return null;
}
const q = (path, params) => `${API}/${path}?${Object.entries(params).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`;
const bn = s => Math.round(Number(s) / 1e8) / 10; // dollars → billions, one decimal

const old = (() => { try { return JSON.parse(readFileSync(OUT, 'utf8')); } catch { return {}; } })();
const out = { ...old };

// The functions as Treasury names them → our key and a short label. Order doesn't matter: the app sorts by size.
const OUTLAYS = {
  'Social Security': 'socialSecurity', 'Medicare': 'medicare', 'Health': 'health', 'Net Interest': 'netInterest',
  'National Defense': 'defense', 'Income Security': 'incomeSecurity', 'Veterans Benefits and Services': 'veterans',
  'Transportation': 'transportation', 'Education, Training, Employment, and Social Services': 'education',
  'Administration of Justice': 'justice', 'Community and Regional Development': 'community',
  'Natural Resources and Environment': 'environment', 'Agriculture': 'agriculture', 'International Affairs': 'international',
  'General Science, Space, and Technology': 'science', 'General Government': 'government', 'Energy': 'energy',
  'Commerce and Housing Credit': 'commerce', 'Undistributed Offsetting Receipts': 'offsetting',
};
const RECEIPTS = {
  'Individual Income Taxes': 'individual', 'Corporation Income Taxes': 'corporate', 'Employment and General Retirement': 'payroll',
  'Unemployment Insurance': 'unemployment', 'Other Retirement': 'otherRetirement', 'Excise Taxes': 'excise',
  'Estate and Gift Taxes': 'estate', 'Customs Duties': 'customs', 'Miscellaneous Receipts': 'misc',
};

// 1. The latest full fiscal year: the most recent September record of MTS Table 9.
const latest = await get(q('v1/accounting/mts/mts_table_9', { sort: '-record_date', 'page[size]': '1', fields: 'record_date' }));
const last = latest?.data?.[0]?.record_date;
if (last) {
  const y = +last.slice(0, 4), m = +last.slice(5, 7), fy = m >= 9 ? y : y - 1; // a September record closes fiscal year y
  const t9 = await get(q('v1/accounting/mts/mts_table_9', { filter: `record_date:eq:${fy}-09-30`, 'page[size]': '200' }));
  if (t9?.data?.length) {
    const year = (field) => {
      const o = { outlays: {}, receipts: {} };
      let section = null;
      for (const r of [...t9.data].sort((a, b) => +a.print_order_nbr - +b.print_order_nbr)) {
        if (r.classification_desc === 'Receipts') section = 'receipts';
        if (r.classification_desc === 'Net Outlays') section = 'outlays';
        const v = r[field]; if (v == null || v === 'null') continue;
        if (r.classification_desc === 'Total') { o[section === 'receipts' ? 'totalReceipts' : 'totalOutlays'] = bn(v); continue; }
        const key = (section === 'outlays' ? OUTLAYS : RECEIPTS)[r.classification_desc];
        if (key) o[section][key] = bn(v);
        else console.warn(`  unknown ${section} line: ${r.classification_desc}`);
      }
      return o;
    };
    const cur = year('current_fytd_rcpt_outly_amt'), prior = year('prior_fytd_rcpt_outly_amt');
    // Sanity: the parts add up to the totals (within rounding), or the table changed shape and we keep the old copy.
    const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
    const ok = o => o.totalOutlays && o.totalReceipts && Math.abs(sum(o.outlays) - o.totalOutlays) < 2 && Math.abs(sum(o.receipts) - o.totalReceipts) < 2;
    if (ok(cur) && ok(prior)) {
      out.fy = fy;
      out.source = `Monthly Treasury Statement, Table 9, fiscal year ${fy} (record of ${fy}-09-30)`;
      out.year = cur; out.prior = prior;
    } else console.warn('  MTS Table 9 parts do not add up to the totals: kept the last good copy');
  }
}

// 2. Debt at the end of that fiscal year and the one before (Debt to the Penny), and today.
const debtOn = async (date) => {
  const j = await get(q('v2/accounting/od/debt_to_penny', { filter: `record_date:lte:${date}`, sort: '-record_date', 'page[size]': '1' }));
  const r = j?.data?.[0];
  return r ? { date: r.record_date, public: bn(r.debt_held_public_amt), intragov: bn(r.intragov_hold_amt), total: bn(r.tot_pub_debt_out_amt) } : null;
};
if (out.fy) {
  const end = await debtOn(`${out.fy}-09-30`), endPrior = await debtOn(`${out.fy - 1}-09-30`);
  if (end && endPrior) out.debt = { end, endPrior };
}
const now = await debtOn(new Date().toISOString().slice(0, 10));

// 3. The debt limit and the debt subject to it, from the latest Daily Treasury Statement.
const dts = await get(q('v1/accounting/dts/debt_subject_to_limit', { sort: '-record_date', 'page[size]': '20' }));
if (dts?.data?.length && now) {
  const day = dts.data[0].record_date, rows = dts.data.filter(r => r.record_date === day);
  const mil = cat => rows.filter(r => r.debt_catg === cat).reduce((a, r) => a + Number(r.close_today_bal), 0); // millions
  const limit = mil('Statutory Debt Limit'), notSubject = mil('Debt Not Subject to Limit'), other = mil('Other Debt Subject to Limit');
  const subject = mil('Debt Held by the Public') + mil('Intragovernmental Holdings') - notSubject + other;
  if (limit > 0 && subject > 0) out.limit = { date: day, limit: Math.round(limit / 100) / 10, subject: Math.round(subject / 100) / 10 };
}
if (now) out.debtNow = now;

// 4. GDP for the fiscal year (October to September: the average of its four quarters, at annual rates).
if (out.fy) {
  const csv = await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=GDP&cosd=${out.fy - 2}-10-01`, 'text');
  const rows = csv?.trim().split('\n').slice(1).map(l => l.split(',')).filter(([, v]) => v && v !== '.').map(([d, v]) => [d, +v]) ?? [];
  const fyGdp = fy => { const qs = rows.filter(([d]) => d >= `${fy - 1}-10-01` && d <= `${fy}-07-01`); return qs.length === 4 ? Math.round(qs.reduce((a, [, v]) => a + v, 0) / 4 * 10) / 10 : null; };
  const g = fyGdp(out.fy), gp = fyGdp(out.fy - 1);
  if (g && gp) out.gdp = { year: g, prior: gp, source: 'BEA nominal GDP (FRED series GDP), average of the fiscal year’s four quarters' };
}

out.updated = new Date().toISOString().slice(0, 10);
// Keep the file stable when nothing but the date changed, so the nightly commit only fires on real news.
const strip = o => JSON.stringify({ ...o, updated: null });
if (strip(out) === strip(old)) { console.log('Budget: no change.'); process.exit(0); }
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`Budget: FY${out.fy}, outlays $${out.year?.totalOutlays}B, receipts $${out.year?.totalReceipts}B, debt held by the public $${out.debt?.end.public}B; limit $${out.limit?.limit}B.`);
