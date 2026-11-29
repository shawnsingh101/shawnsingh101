// The US federal budget for the latest full fiscal year, as a picture and as cards that always agree with it, like
// src/geotime.ts for the time scale. The numbers are in data/budget.json, refreshed nightly from Treasury Fiscal Data
// by scripts/sync-budget.mjs (each year's September statement closes the year); the mandatory/discretionary split
// there is CBO's, written by hand. All amounts are billions of dollars.
import raw from '../data/budget.json';

export interface Slice { key: string; name: string; amount: number; prior?: number; color: string; about: string }
type Year = { outlays: Record<string, number>; receipts: Record<string, number>; totalOutlays: number; totalReceipts: number };
type Debt = { date: string; public: number; intragov: number; total: number };
export interface Budget {
  fy: number; source: string; updated: string; year: Year; prior: Year;
  debt: { end: Debt; endPrior: Debt }; debtNow: Debt; limit: { date: string; limit: number; subject: number };
  gdp: { year: number; prior: number; source: string };
  split: { fy: number; mandatoryPctGdp: number; discretionaryPctGdp: number; kind: string; source: string };
}
export const BUDGET = raw as unknown as Budget;

// Soft pastel fills (GUIDELINES §8, diagram look). Spending in warm-to-cool, revenue in greens and blues.
const SPEND: [string, string, string, string[]][] = [
  ['socialSecurity', 'Social Security', '#f4b9a8', ['Monthly benefits for retired workers, people with disabilities, and their survivors; paid for mostly by the payroll tax']],
  ['medicare', 'Medicare', '#f6cf9a', ['Health insurance for people 65 and over and some people with disabilities']],
  ['netInterest', 'Net interest', '#c9b6e4', ['Interest paid on the debt held by the public, minus interest the government earns']],
  ['health', 'Health (mostly Medicaid)', '#f3a9c0', ['Medicaid, the Children’s Health Insurance Program, Affordable Care Act subsidies, and health research such as the NIH']],
  ['defense', 'National defense', '#a9c4e8', ['The Defense Department, plus the Energy Department’s nuclear weapons work']],
  ['incomeSecurity', 'Income security', '#b5dcc4', ['Food aid (SNAP), refundable tax credits, unemployment benefits, housing aid and federal workers’ pensions']],
  ['veterans', 'Veterans', '#d9d3a0', ['Veterans’ disability pay, pensions, health care (the VA hospitals) and the GI Bill']],
];
const SPEND_REST = { name: 'Everything else', color: '#d7d9de', about: 'Transportation, education, justice, international affairs, science and space, farms, the environment and the rest of government, minus receipts the budget counts as negative spending' };
const REV: [string[], string, string, string][] = [
  [['individual'], 'Individual income taxes', '#a8d5c2', 'The income tax people pay on wages, business income and investments'],
  [['payroll', 'unemployment', 'otherRetirement'], 'Payroll taxes', '#a9c8e6', 'Social Security and Medicare taxes on wages (FICA), plus unemployment insurance taxes'],
  [['corporate'], 'Corporate income taxes', '#c6dca0', 'Tax on corporations’ profits'],
  [['customs'], 'Customs duties (tariffs)', '#e8d7a0', 'Taxes on imported goods'],
  [['excise'], 'Excise taxes', '#c4c0e6', 'Taxes on particular goods, such as gasoline, tobacco, alcohol and airline tickets'],
];
const REV_REST = { name: 'Everything else', color: '#d7d9de', about: 'Estate and gift taxes, Federal Reserve earnings sent to the Treasury, fees and fines' };

const sumOf = (o: Record<string, number>, keys: string[]) => keys.reduce((a, k) => a + (o[k] ?? 0), 0);
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Spending by budget function, the biggest first, with everything else in one block. */
export function spending(b = BUDGET): Slice[] {
  const top = SPEND.map(([key, name, color, [about]]) => ({ key, name, color, about, amount: b.year.outlays[key], prior: b.prior.outlays[key] }))
    .sort((x, y) => y.amount - x.amount);
  const shown = top.reduce((a, s) => a + s.amount, 0), shownPrior = top.reduce((a, s) => a + (s.prior ?? 0), 0);
  return [...top, { key: 'rest', ...SPEND_REST, amount: r1(b.year.totalOutlays - shown), prior: r1(b.prior.totalOutlays - shownPrior) }];
}
/** Revenue by source, the biggest first. */
export function revenue(b = BUDGET): Slice[] {
  const top = REV.map(([keys, name, color, about]) => ({ key: keys[0], name, color, about, amount: r1(sumOf(b.year.receipts, keys)), prior: r1(sumOf(b.prior.receipts, keys)) }))
    .sort((x, y) => y.amount - x.amount);
  const shown = top.reduce((a, s) => a + s.amount, 0), shownPrior = top.reduce((a, s) => a + (s.prior ?? 0), 0);
  return [...top, { key: 'rest', ...REV_REST, amount: r1(b.year.totalReceipts - shown), prior: r1(b.prior.totalReceipts - shownPrior) }];
}
/** The three kinds of spending. Net interest is Treasury's actual figure; the rest is split in CBO's proportions. */
export function kinds(b = BUDGET): Slice[] {
  const ni = b.year.outlays.netInterest, rest = b.year.totalOutlays - ni, m = b.split.mandatoryPctGdp, d = b.split.discretionaryPctGdp;
  return [
    { key: 'mandatory', name: 'Mandatory', color: '#f4c4a8', amount: r1(rest * m / (m + d)), about: 'Set by standing law, not voted on each year: Social Security, Medicare, most of Medicaid, food aid, veterans’ benefits. Whoever qualifies is paid' },
    { key: 'discretionary', name: 'Discretionary', color: '#a9c4e8', amount: r1(rest * d / (m + d)), about: 'Set each year by Congress in the 12 appropriations bills: defense (about half) and the running of every agency' },
    { key: 'netInterest', name: 'Net interest', color: '#c9b6e4', amount: ni, about: 'Interest on the debt held by the public. Owed by law, so Congress doesn’t vote on it' },
  ];
}

// Formatting: "$7.4 trillion", "$965 billion"; shares and % of GDP.
export const money = (bn: number, digits = 1) => Math.abs(bn) >= 1000 ? `$${(bn / 1000).toFixed(digits)} trillion` : `$${Math.round(bn)} billion`;
export const short = (bn: number) => Math.abs(bn) >= 1000 ? `$${(bn / 1000).toFixed(2)}T` : `$${Math.round(bn)}B`;
export const pct = (part: number, whole: number, digits = 0) => `${((100 * part) / whole).toFixed(digits)}%`;
export const deficit = (b = BUDGET) => r1(b.year.totalOutlays - b.year.totalReceipts);
export const deficitPrior = (b = BUDGET) => r1(b.prior.totalOutlays - b.prior.totalReceipts);
export const fyRange = (fy: number) => `October ${fy - 1} to September ${fy}`;
/** "about a fifth", "about a quarter": plain words for a share, used where a card asks for the size in words. */
export function inWords(share: number): string {
  const W: [number, string][] = [[1 / 10, 'a tenth'], [1 / 8, 'an eighth'], [1 / 7, 'a seventh'], [1 / 6, 'a sixth'], [1 / 5, 'a fifth'], [1 / 4, 'a quarter'], [1 / 3, 'a third'], [2 / 5, 'two-fifths'], [1 / 2, 'half'], [3 / 5, 'three-fifths'], [2 / 3, 'two-thirds'], [3 / 4, 'three-quarters']];
  return 'about ' + W.reduce((best, w) => (Math.abs(w[0] - share) < Math.abs(best[0] - share) ? w : best))[1];
}

/** A budget card's blocks: which picture a `[budget: …]` card draws. */
export const BUDGET_CARDS: Record<string, () => Slice[]> = { spending, revenue, kinds };

/**
 * The deck built from the numbers, so the cards always say what the chart shows. When next year's September
 * statement arrives, the answers change and the cards come back for review (their questions stay the same).
 */
export function budgetDeck(b = BUDGET): string {
  const fy = b.fy, S = spending(b), R = revenue(b), K = kinds(b), out = b.year.totalOutlays, rec = b.year.totalReceipts, def = deficit(b);
  const by = (k: string) => S.find(s => s.key === k)!;
  const ni = by('netInterest'), def0 = by('defense'), ss = by('socialSecurity');
  const de = b.debt.end, gdp = b.gdp.year;
  const asOf = `as of: fiscal year ${fy}`;
  const src = 'source: https://fiscaldata.treasury.gov/americas-finance-guide/';
  const L: string[] = ['---', 'title: The numbers', 'path: Macroeconomics / The federal budget', 'cap: 105', 'crs: Economics and Public Finance', 'shelves: Economics', 'icon: chart', '---',
    `Fiscal year ${fy} in numbers, from the Treasury’s year-end statement: what the government spent and on what, what it took in and from where, the deficit and the debt. The same numbers as the budget chart on the Policy page; when next year’s are in, these cards change with them.`];

  L.push('## The budget as a picture');
  L.push(`- [budget: spending] The biggest slices of federal spending in fiscal year ${fy}`, asOf);
  L.push(`- [budget: revenue] Where the federal government’s money came from in fiscal year ${fy}`, asOf, 'also in: How America taxes');
  L.push(`- [budget: kinds] Federal spending in fiscal year ${fy}, by kind`, asOf, 'also in: Funding the government now', `> Mandatory and discretionary are split in CBO’s proportions (${b.split.source}); net interest is the Treasury’s actual figure.`);

  L.push(`## Fiscal year ${fy}: the totals`);
  L.push(`- In fiscal year ${fy} (${fyRange(fy)}) the federal government spent {{${money(out)}|how much?}}.`, asOf, src,
    `> ${pct(out, gdp, 1)} of GDP. Up ${money(out - b.prior.totalOutlays)} from fiscal year ${fy - 1}.`);
  L.push(`- In fiscal year ${fy} the federal government took in {{${money(rec)}|how much?}} in revenue.`, asOf, src,
    `> ${pct(rec, gdp, 1)} of GDP. Up ${money(rec - b.prior.totalReceipts)} from fiscal year ${fy - 1}.`);
  L.push(`- The deficit in fiscal year ${fy} was {{${money(def)}|how much?}}, ${pct(def, gdp, 1)} of GDP.`, asOf, src,
    `> Spending ${money(out)} minus revenue ${money(rec)}. In fiscal year ${fy - 1} it was ${money(deficitPrior(b), 2)}.`);
  L.push(`- In fiscal year ${fy} the government borrowed about {{${Math.round((100 * def) / out)} cents|how much?}} of every dollar it spent.`, asOf);

  L.push('## Where the money goes');
  L.push(`- The biggest single item in the federal budget in fiscal year ${fy} was {{${S[0].name}|which program?}}, ${money(S[0].amount)}, ${pct(S[0].amount, out)} of spending.`, asOf, src);
  L.push(`- ${ss.name}, Medicare, and Medicaid with the other health programs together were {{${inWords((ss.amount + by('medicare').amount + by('health').amount) / out)}|what share?}} of federal spending in fiscal year ${fy}.`, asOf,
    `> ${money(ss.amount + by('medicare').amount + by('health').amount)} of ${money(out)}. The health programs are mostly Medicaid, plus CHIP, Affordable Care Act subsidies and health research.`);
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
  const rank = S.indexOf(ni) + 1, ahead = S.slice(0, rank - 1).map(s => s.name);
  L.push(`- In fiscal year ${fy} interest on the debt was the {{${ORD[rank]}|how big?}}-largest item in the federal budget.`, asOf,
    `> ${money(ni.amount, 2)}${ahead.length ? `, after ${ahead.join(' and ')}` : ''}; ${ni.amount > def0.amount ? 'more than' : 'less than'} national defense (${money(def0.amount)}).`);
  L.push(`- Net interest on the debt was {{${money(ni.amount, 2)}|how much?}} in fiscal year ${fy}, ${pct(ni.amount, out)} of spending.`, asOf, src,
    `> Up from ${money(ni.prior ?? 0)} in fiscal year ${fy - 1}.`);
  L.push(`- National defense cost {{${money(def0.amount)}|how much?}} in fiscal year ${fy}, ${pct(def0.amount, out)} of spending.`, asOf, src);
  L.push(`- Mandatory spending was {{${inWords(K[0].amount / out)}|what share?}} of the federal budget in fiscal year ${fy}; discretionary spending, ${inWords(K[1].amount / out)}.`, asOf,
    `> About ${money(K[0].amount)} mandatory, ${money(K[1].amount)} discretionary and ${money(K[2].amount, 2)} net interest (${b.split.source}).`);

  L.push('## Where the money comes from');
  L.push(`- The biggest source of federal revenue is {{${R[0].name.toLowerCase()}|which tax?}}: ${pct(R[0].amount, rec)} of the total in fiscal year ${fy}.`, asOf, src, 'also in: How America taxes');
  L.push(`- The second-biggest source of federal revenue is {{${R[1].name.toLowerCase()}|which tax?}}: ${pct(R[1].amount, rec)} of the total in fiscal year ${fy}.`, asOf, src, 'also in: How America taxes',
    `> ${R[1].about}.`);
  const corp = R.find(r => r.key === 'corporate')!, cus = R.find(r => r.key === 'customs')!;
  L.push(`- Corporate income taxes brought in {{${money(corp.amount)}|how much?}} in fiscal year ${fy}, ${pct(corp.amount, rec)} of revenue.`, asOf, src, 'also in: How America taxes');
  L.push(`- Customs duties (tariffs) brought in {{${money(cus.amount)}|how much?}} in fiscal year ${fy}, ${pct(cus.amount, rec)} of revenue.`, asOf, src,
    `> ${money(cus.prior ?? 0)} in fiscal year ${fy - 1}.`);

  L.push('## The debt');
  L.push(`- At the end of fiscal year ${fy} the debt held by the public was {{${money(de.public)}|how much?}}.`, asOf, 'source: https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/',
    `> Treasury’s Debt to the Penny, ${new Date(de.date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}. A year earlier: ${money(b.debt.endPrior.public)}.`);
  L.push(`- At the end of fiscal year ${fy} the debt held by the public was {{${pct(de.public, gdp)}|what share of GDP?}} of GDP.`, asOf,
    `> ${money(de.public)} against GDP of ${money(gdp)} (${b.gdp.source}).`);
  L.push(`- The total federal debt at the end of fiscal year ${fy} was {{${money(de.total)}|how much?}}, ${pct(de.total, gdp)} of GDP.`, asOf, 'source: https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/',
    `> ${money(de.public)} held by the public plus ${money(de.intragov)} the government owes its own trust funds.`);
  L.push(`- The debt the government owes its own trust funds (intragovernmental debt) was {{${money(de.intragov)}|how much?}} at the end of fiscal year ${fy}.`, asOf);
  L.push(`- The debt limit is {{${money(b.limit.limit)}|how much?}}.`, asOf,
    'source: https://fiscaldata.treasury.gov/datasets/daily-treasury-statement/',
    ...(b.limit.limit === 41104 ? ['> Set by the One Big Beautiful Bill Act (July 2025), which raised it by $5 trillion.'] : []));
  return L.join('\n');
}
