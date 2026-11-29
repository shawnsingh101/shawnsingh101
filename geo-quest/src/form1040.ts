// Form 1040 line by line, with example households flowing through every line, like an equation's worked example
// (src/equations.ts). The lines and their wording follow the IRS's 2025 Form 1040 (the return filed in 2026) and the
// 2025 schedules that feed it: Schedule C (a business), Schedule SE (self-employment tax), Schedule E (a rental),
// Schedules 1 and 2, and Form 8995 (the qualified business income deduction). The households' numbers are worked out
// here, so the form view, the cards and the lessons always agree. The tax on line 16 follows the IRS Tax Table for
// taxable income under $100,000 (the tax on the middle of the $50 row), and the audit checks it, and each household's
// key numbers, against the figures printed in the 2025 instructions and written in the decks.

export const TAX_YEAR = 2025;

export interface Business {
  what: string;                 // what the business is, for the explanation
  owner: string;                // whose business it is (self-employment tax is figured per person)
  ownerWages: number;           // the owner's own W-2 Social Security wages (Schedule SE, line 8a)
  receipts: number;             // Schedule C, line 1: everything the business took in from sales
  returns: number;              // line 2: refunds and allowances given to customers
  inventoryStart: number;       // line 35: last year's closing inventory
  purchases: number;            // line 36: stock bought for resale, less anything taken home
  inventoryEnd: number;         // line 41: the count at year end
  expenses: Record<string, number>;   // Part II, by Schedule C line number
  other: [string, number][];    // Part V, listed and totaled on line 48 → line 27b
}
export interface Rental {
  what: string;
  rents: number;                // Schedule E, line 3
  expenses: Record<string, number>;   // lines 5–17 and 19, by line number
  building: number;             // the building's cost, not counting the land (land isn't depreciated)
  placedInService: number;      // the year the house was first rented out
}
export interface Household {
  id: string;                   // the short name a card can name: [1040: 13a brooks]
  name: string;
  who: string;
  wages: number;                // W-2 box 1, all jobs together
  overtimePremium: number;      // the "half" of time-and-a-half included in those wages (Schedule 1-A, Part III)
  interest: number;             // Form 1099-INT
  studentLoanInterest: number;  // Form 1098-E; Schedule 1, line 21
  withheld: number;             // federal income tax withheld, W-2 box 2
  estimated: number;            // estimated tax paid during the year (1040-ES)
  children: number;             // under 17, for the child tax credit
  business?: Business;
  rental?: Rental;
}

/** The first household: a married couple with two jobs, nothing but wages and a little interest. */
export const HOUSEHOLD: Household = {
  id: 'rivera',
  name: 'Sam and Alex Rivera',
  who: 'a married couple filing jointly, two children under 17, both parents working',
  wages: 96_000,
  overtimePremium: 2_000,
  interest: 400,
  studentLoanInterest: 1_500,
  withheld: 3_900,
  estimated: 0,
  children: 2,
};

/** The second household: one spouse runs a store as a sole proprietor, the other has a job, and they rent out a house. */
export const BUSINESS_HOUSEHOLD: Household = {
  id: 'brooks',
  name: 'Jordan and Casey Brooks',
  who: 'a married couple filing jointly, one child under 17. Jordan owns a convenience store (no partners, no corporation), Casey works for a salary, and they rent out a house they own',
  wages: 52_000,
  overtimePremium: 0,
  interest: 0,
  studentLoanInterest: 0,
  withheld: 3_400,
  estimated: 7_200,             // four payments of $1,800: April 15, June 16 and September 15, 2025, and January 15, 2026
  children: 1,
  business: {
    what: 'a convenience store',
    owner: 'Jordan',
    ownerWages: 0,
    receipts: 420_000,
    returns: 0,
    inventoryStart: 28_000,
    purchases: 312_000,
    inventoryEnd: 30_000,
    expenses: { '15': 3_000, '17': 1_200, '20b': 24_000, '21': 1_500, '22': 800, '23': 2_500, '25': 9_000, '26': 18_000 },
    other: [['Credit card processing fees', 4_000]],
  },
  rental: {
    what: 'a single-family house, rented all year for $2,100 a month',
    rents: 25_200,
    expenses: { '9': 1_300, '12': 5_400, '14': 1_500, '16': 5_800 },
    building: 200_000,
    placedInService: 2020,
  },
};

export const HOUSEHOLDS = [HOUSEHOLD, BUSINESS_HOUSEHOLD];

// 2025 figures for married filing jointly (IRS Form 1040, its schedules and instructions, after the One Big Beautiful Bill Act).
export const RULES = {
  standardDeduction: 31_500,
  childCredit: 2_200,      // per qualifying child (Schedule 8812); up to $1,700 of it refundable as the ACTC
  brackets: [[23_850, 0.10], [96_950, 0.12], [206_700, 0.22], [394_600, 0.24], [501_050, 0.32], [751_600, 0.35], [Infinity, 0.37]] as [number, number][],
  studentLoanMax: 2_500,
  seFactor: 0.9235,        // Schedule SE, line 4a: net earnings are 92.35% of the profit
  ssRate: 0.124,           // line 10: Social Security, both halves (employee and employer)
  medicareRate: 0.029,     // line 11: Medicare, both halves
  ssWageBase: 176_100,     // line 7: the most wages and self-employment earnings Social Security taxes in 2025
  qbiRate: 0.20,           // Form 8995, lines 5 and 14
  qbiSimpleLimit: 394_600, // Form 8995 is for taxable income up to this (married filing jointly); above it, Form 8995-A
  residentialRate: 0.03636, // Pub. 946, Table A-6: 27.5-year straight line, a full year (recovery years 2–9)
};

export type FormId = '1040' | 'C' | 'SE' | 'E' | 'S1' | 'S2' | 'F8995';
export const FORM_NAMES: Record<FormId, string> = { '1040': 'Form 1040', C: 'Schedule C', SE: 'Schedule SE', E: 'Schedule E', S1: 'Schedule 1', S2: 'Schedule 2', F8995: 'Form 8995' };
export const FORM_TITLES: Record<FormId, string> = {
  '1040': 'U.S. Individual Income Tax Return', C: 'Profit or Loss From Business', SE: 'Self-Employment Tax',
  E: 'Supplemental Income and Loss (rentals)', S1: 'Additional Income and Adjustments to Income', S2: 'Additional Taxes',
  F8995: 'Qualified Business Income Deduction',
};
/** The order the forms are filled in: each one feeds the ones after it, and Form 1040 last. */
export const FORM_ORDER: FormId[] = ['C', 'SE', 'E', 'S1', 'S2', 'F8995', '1040'];
const FORM_CODES: Record<string, FormId> = { C: 'C', SE: 'SE', E: 'E', S1: 'S1', S2: 'S2', '1': 'S1', '2': 'S2', '8995': 'F8995', F8995: 'F8995' };

export type Part = string;
export interface Line {
  form: FormId;
  n: string;          // the line number as printed: "1a", "11b", "25d"
  label: string;      // the form's own words, shortened
  part: Part;
  name?: string;      // what the line is called, when it has a name ("adjusted gross income")
  how?: string;       // the arithmetic, in line numbers; another form's line as "S1:10" or "C:31"
  from?: string;      // where the number comes from: a W-2 box, a schedule
  about: string;      // what it is, in plain words
  fill?: string;      // how to fill it in: where to find the number, or the arithmetic (a card's answer)
  value: number;      // the household's amount (0: the line is left empty)
}

/** Tax on taxable income for married filing jointly, by the brackets. */
export function bracketTax(ti: number, b = RULES.brackets): number {
  let tax = 0, lo = 0;
  for (const [hi, r] of b) { if (ti <= lo) break; tax += (Math.min(ti, hi) - lo) * r; lo = hi; }
  return tax;
}
/** The Tax Table: under $100,000, the tax on the middle of the $50 row (under $5 and $25 the rows are narrower), rounded. */
export function tableTax(ti: number): number {
  if (ti <= 0) return 0;
  if (ti >= 100_000) return Math.round(bracketTax(ti));
  const step = ti < 5 ? 5 : ti < 25 ? 10 : ti < 3_000 ? 25 : 50, lo = Math.floor(ti / step) * step;
  return Math.round(bracketTax(lo + step / 2));
}
/** Depreciation on a rental building for the tax year: Table A-6's full-year rate, for years 2–9 of the 27.5. */
export function rentalDepreciation(r: Rental, rules = RULES): number {
  const year = TAX_YEAR - r.placedInService + 1;
  if (year < 2 || year > 9) throw new Error(`rentalDepreciation: recovery year ${year} isn't covered (only years 2–9 use ${rules.residentialRate})`);
  return Math.round(r.building * rules.residentialRate);
}

const usd0 = (x: number) => '$' + x.toLocaleString('en-US');

/** Every line of the household's return, schedule by schedule, with its numbers worked out. Amounts are rounded to
 *  whole dollars line by line, as the IRS allows. */
export function taxReturn(h: Household = HOUSEHOLD, r = RULES): Line[] {
  const L: Line[] = [];
  const v: Record<string, number> = {};
  const key = (f: FormId, n: string) => f + ':' + n;
  const val = (f: FormId, n: string) => v[key(f, n)] ?? 0;
  const sum = (f: FormId, ns: string[]) => ns.reduce((a, n) => a + val(f, n), 0);
  const adder = (form: FormId) => (l: Omit<Line, 'value' | 'form'>, value = 0) => {
    v[key(form, l.n)] = Math.max(0, Math.round(value)); L.push({ ...l, form, value: v[key(form, l.n)] });
  };
  const b = h.business, rent = h.rental;

  // Schedule C: the store's profit.
  const C = adder('C'), CI = 'Part I: Income', CX = 'Part II: Expenses', CN = 'Net profit';
  const cogsDone = () => {
    const G = 'Part III: Cost of goods sold';
    C({ fill: 'Copy last year’s line 41: what the stock on the shelves was worth when last year ended', n: '35', part: G, label: 'Inventory at beginning of year', about: 'This year starts with what last year ended with' }, b?.inventoryStart);
    C({ fill: 'Add up the invoices for everything you bought to resell during the year, then subtract anything you took for your own family’s use', n: '36', part: G, label: 'Purchases less cost of items withdrawn for personal use', about: 'Stock bought to sell. What the family took home isn’t a business cost' }, b?.purchases);
    C({ n: '37', part: G, label: 'Cost of labor (not paid to yourself)', about: 'For a business that makes things. A store’s clerks go on line 26 instead' });
    C({ n: '38', part: G, label: 'Materials and supplies', about: 'Materials that go into products the business makes' });
    C({ n: '39', part: G, label: 'Other costs', about: 'Other costs of getting goods ready to sell' });
    C({ n: '40', part: G, label: 'Add lines 35 through 39', how: '35 + 36 + 37 + 38 + 39', about: 'Everything that was on the shelves, or could have been, during the year' }, sum('C', ['35', '36', '37', '38', '39']));
    C({ fill: 'Count what’s left on the shelves on the last day of the year and value it at what you paid for it (cost)', n: '41', part: G, label: 'Inventory at end of year', about: 'What wasn’t sold isn’t a cost yet: it carries over to next year as line 35' }, b?.inventoryEnd);
    C({ fill: 'Line 40 minus line 41: the cost of what you actually sold. Copy it to line 4', n: '42', part: G, label: 'Cost of goods sold. Subtract line 41 from line 40', name: 'cost of goods sold', how: '40 − 41', about: 'Only the goods that were sold count against this year’s sales' }, val('C', '40') - val('C', '41'));
  };
  cogsDone();
  C({ fill: 'Add up all the money the business took in from sales for the year (register totals, card deposits, any Forms 1099-K), leaving out the sales tax you collected for the state', n: '1', part: CI, label: 'Gross receipts or sales', name: 'gross receipts', about: 'Every sale, before any costs. Sales tax collected from customers and paid over to the state is neither income nor an expense' }, b?.receipts);
  C({ n: '2', part: CI, label: 'Returns and allowances', about: 'Refunds and price reductions given to customers' }, b?.returns);
  C({ n: '3', part: CI, label: 'Subtract line 2 from line 1', how: '1 − 2', about: 'Net sales' }, val('C', '1') - val('C', '2'));
  C({ fill: 'Fill in Part III (inventory at the start, plus purchases, minus inventory at the end) and copy its line 42', n: '4', part: CI, label: 'Cost of goods sold (from line 42)', how: '42', from: 'Part III, line 42', about: 'What the goods that were sold cost the store' }, val('C', '42'));
  C({ fill: 'Line 3 minus line 4: sales minus what the goods sold cost you', n: '5', part: CI, label: 'Gross profit. Subtract line 4 from line 3', name: 'gross profit', how: '3 − 4', about: 'What’s left of the sales to pay the rent, the help and the owner' }, val('C', '3') - val('C', '4'));
  C({ fill: 'Business income that isn’t a sale: a fuel tax credit or refund, sales tax the state let you keep, a rebate from a supplier', n: '6', part: CI, label: 'Other income, including federal and state gasoline or fuel tax credit or refund', about: 'Other business income. A gas station that claimed a fuel tax credit or refund reports it here' });
  C({ n: '7', part: CI, label: 'Gross income. Add lines 5 and 6', how: '5 + 6', about: 'All the business’s income before expenses' }, val('C', '5') + val('C', '6'));
  const ex: [string, string, string, string?][] = [
    ['8', 'Advertising', 'Ads, flyers, signs'],
    ['9', 'Car and truck expenses', 'Business driving: the standard mileage rate or actual costs'],
    ['10', 'Commissions and fees', 'Commissions and fees paid to others'],
    ['11', 'Contract labor', 'Paid to people who aren’t employees (they get a Form 1099-NEC)'],
    ['13', 'Depreciation and section 179 expense deduction', 'Equipment that lasts years (coolers, a register), deducted over its life on Form 4562'],
    ['14', 'Employee benefit programs', 'Health and other benefits for employees'],
    ['15', 'Insurance (other than health)', 'The store’s liability and property insurance', 'Add up the premiums for the year’s business insurance policies'],
    ['16a', 'Interest: mortgage (paid to banks, etc.)', 'Interest on a loan for the business’s building'],
    ['16b', 'Interest: vehicle loan', 'The business share of interest on a vehicle loan'],
    ['16c', 'Interest: other', 'Interest on other business loans'],
    ['17', 'Legal and professional services', 'The accountant, a lawyer'],
    ['18', 'Office expense', 'Postage, office supplies'],
    ['19', 'Pension and profit-sharing plans', 'Contributions for employees (the owner’s own go on Schedule 1)'],
    ['20a', 'Rent or lease: vehicles, machinery, and equipment', 'Leased equipment'],
    ['20b', 'Rent or lease: other business property', 'The rent for the store', 'Add up the year’s rent for the store’s space (from the lease or the checks)'],
    ['21', 'Repairs and maintenance', 'Fixing things, not improving them (an improvement is depreciated)'],
    ['22', 'Supplies (not included in Part III)', 'Bags, cleaning supplies: things used up, not sold'],
    ['23', 'Taxes and licenses', 'Business licenses, the employer’s share of payroll taxes. Not income tax, and not sales tax collected from customers'],
    ['24a', 'Travel', 'Business trips away from home'],
    ['24b', 'Deductible meals', 'Business meals, generally half deductible'],
    ['25', 'Utilities', 'Electricity, gas, water, phone and internet for the store'],
    ['26', 'Wages (less employment credits)', 'What the store paid its employees (from the W-2s it issued). Not the owner: a sole proprietor isn’t paid wages', 'Copy box 1 of the W-2s the business gave its employees, added up (never the owner’s own draw)'],
  ];
  for (const [n, label, about, fill] of ex) C({ n, part: CX, label, about, fill }, b?.expenses[n]);
  C({ n: '27a', part: CX, label: 'Energy efficient commercial buildings deduction (Form 7205)', about: 'For energy-saving building improvements' });
  C({ fill: 'List every other business expense in Part V (each with what it was), add them up on line 48 and copy the total here', n: '27b', part: CX, label: 'Other expenses (from line 48)', how: '48', from: 'Part V, line 48', about: `Expenses with no line of their own${b?.other.length ? ': here, ' + b.other.map(([w, a]) => `${w.toLowerCase()} (${usd0(a)})`).join(', ') : ''}` }, b?.other.reduce((a, [, x]) => a + x, 0));
  C({ n: '48', part: 'Part V: Other expenses', label: 'Total other expenses', about: 'Part V’s list, added up' }, val('C', '27b'));
  C({ fill: 'Add lines 8 through 27b: all the business expenses except the home office', n: '28', part: CN, label: 'Total expenses before expenses for business use of home. Add lines 8 through 27b', name: 'total expenses', how: '8 + 9 + 10 + 11 + 13 + 14 + 15 + 16a + 16b + 16c + 17 + 18 + 19 + 20a + 20b + 21 + 22 + 23 + 24a + 24b + 25 + 26 + 27a + 27b', about: 'Every cost of running the business, other than the goods it sold' }, sum('C', ['8', '9', '10', '11', '13', '14', '15', '16a', '16b', '16c', '17', '18', '19', '20a', '20b', '21', '22', '23', '24a', '24b', '25', '26', '27a', '27b']));
  C({ n: '29', part: CN, label: 'Tentative profit or (loss). Subtract line 28 from line 7', how: '7 − 28', about: 'The profit before a home office' }, val('C', '7') - val('C', '28'));
  C({ n: '30', part: CN, label: 'Expenses for business use of your home', about: 'Only for part of a home used regularly and only for the business (Form 8829 or the simplified method)' });
  C({ fill: 'Line 29 minus line 30. A profit goes on Schedule 1, line 3, and on Schedule SE, line 2', n: '31', part: CN, label: 'Net profit or (loss). Subtract line 30 from line 29', name: 'net profit', how: '29 − 30', about: 'The owner’s income from the business, taxed twice over: income tax on the 1040 and self-employment tax on Schedule SE. It’s profit whether or not the owner took it out of the business' }, val('C', '29') - val('C', '30'));

  // Schedule SE: Social Security and Medicare for the self-employed.
  const SE = adder('SE'), SP = 'Part I: Self-employment tax';
  SE({ fill: 'Copy the net profit from Schedule C, line 31', n: '2', part: SP, label: 'Net profit or (loss) from Schedule C, line 31', how: 'C:31', from: 'Schedule C, line 31', about: `Self-employment income: ${b ? b.owner + '’s alone. Each spouse with a business files a Schedule SE of their own' : 'each self-employed person files their own Schedule SE'}` }, val('C', '31'));
  SE({ n: '3', part: SP, label: 'Combine lines 1a, 1b, and 2', how: '2', about: 'Farm and nonfarm self-employment income together' }, val('SE', '2'));
  SE({ fill: 'Multiply line 3 by 92.35% (0.9235)', n: '4a', part: SP, label: 'If line 3 is more than zero, multiply line 3 by 92.35% (0.9235)', name: 'net earnings from self-employment', how: '3 × 0.9235', about: 'An employee pays tax on wages but not on the employer’s half of the tax; taking 7.65% off (100% − 7.65% = 92.35%) does the same for the self-employed' }, val('SE', '3') * r.seFactor);
  SE({ n: '4c', part: SP, label: 'Combine lines 4a and 4b. If less than $400, stop; you don’t owe self-employment tax', how: '4a', about: 'Under $400 of net earnings, there’s no self-employment tax' }, val('SE', '4a'));
  SE({ n: '6', part: SP, label: 'Add lines 4c and 5b', how: '4c', about: 'Net earnings, including any church employee income' }, val('SE', '4c'));
  SE({ n: '7', part: SP, label: 'Maximum amount of combined wages and self-employment earnings subject to social security tax for 2025', about: 'The Social Security wage base: earnings above it pay only Medicare' }, r.ssWageBase);
  SE({ fill: 'Add up boxes 3 and 7 of your own W-2s from any job (not your spouse’s)', n: '8a', part: SP, label: 'Total social security wages and tips (boxes 3 and 7 on Form(s) W-2)', from: 'W-2, boxes 3 and 7', about: `Wages that already paid Social Security count toward the wage base. ${b ? b.owner + ' has no job besides the store' : ''}` }, b?.ownerWages);
  SE({ n: '9', part: SP, label: 'Subtract line 8d from line 7', how: '7 − 8a', about: 'How much room is left under the wage base' }, val('SE', '7') - val('SE', '8a'));
  SE({ fill: 'Multiply line 6 or line 9, whichever is smaller, by 12.4% (0.124)', n: '10', part: SP, label: 'Multiply the smaller of line 6 or line 9 by 12.4% (0.124)', how: '6 × 0.124', about: 'Social Security: the employee’s 6.2% and the employer’s 6.2%, both paid by the owner' }, Math.min(val('SE', '6'), val('SE', '9')) * r.ssRate);
  SE({ fill: 'Multiply line 6 by 2.9% (0.029)', n: '11', part: SP, label: 'Multiply line 6 by 2.9% (0.029)', how: '6 × 0.029', about: 'Medicare: both halves of 1.45%, with no ceiling' }, val('SE', '6') * r.medicareRate);
  SE({ fill: 'Add lines 10 and 11. Copy it to Schedule 2, line 4', n: '12', part: SP, label: 'Self-employment tax. Add lines 10 and 11', name: 'self-employment tax', how: '10 + 11', about: 'About 15.3% of net earnings: the Social Security and Medicare an employer and employee would split, paid by one person. It goes on top of income tax, through Schedule 2 to line 23' }, val('SE', '10') + val('SE', '11'));
  SE({ fill: 'Line 12 times 50%. Copy it to Schedule 1, line 15', n: '13', part: SP, label: 'Deduction for one-half of self-employment tax. Multiply line 12 by 50% (0.50)', how: '12 × 0.5', about: 'The employer’s half is a business cost for a company, so the self-employed subtract it from income too' }, val('SE', '12') * 0.5);

  // Schedule E: the rental house.
  const E = adder('E'), EI = 'Part I: Rental real estate (property A)';
  const dep = rent ? rentalDepreciation(rent, r) : 0;
  E({ fill: 'Add up the rent the tenants paid for the year (from your bank deposits or rent ledger); count a deposit you kept for damage, not one you’ll give back', n: '3', part: EI, label: 'Rents received', name: 'rents received', about: rent ? `The property: ${rent.what}` : 'Rent from each property, in its own column (A, B, C)' }, rent?.rents);
  const ee: [string, string, string, string?][] = [
    ['5', 'Advertising', 'Listing the place for rent'],
    ['6', 'Auto and travel', 'Driving to the property to collect rent or fix things'],
    ['7', 'Cleaning and maintenance', 'Cleaning, lawn care, snow removal'],
    ['8', 'Commissions', 'Paid to an agent to find a tenant'],
    ['9', 'Insurance', 'The landlord’s policy on the house', 'Add up the year’s premiums for the rental’s insurance policy'],
    ['10', 'Legal and other professional fees', 'A lawyer for a lease, the accountant’s fee for this schedule'],
    ['11', 'Management fees', 'Paid to a property manager'],
    ['12', 'Mortgage interest paid to banks, etc.', 'Interest only (not the part of the payment that pays down the loan)', 'Copy box 1 of the Form 1098 from the bank for the rental’s mortgage (the interest, not the whole payment)'],
    ['13', 'Other interest', 'Interest on other loans for the property'],
    ['14', 'Repairs', 'Fixing what broke. A new roof or kitchen is an improvement, depreciated instead'],
    ['15', 'Supplies', 'Small things used up'],
    ['16', 'Taxes', 'The property tax on the rental', 'Copy the property tax paid on the rental for the year, from the township’s tax bills'],
    ['17', 'Utilities', 'Only utilities the landlord pays. Here, the tenants pay their own'],
  ];
  for (const [n, label, about, fill] of ee) E({ n, part: EI, label, about, fill }, rent?.expenses[n]);
  E({ fill: 'Divide what the building cost (not the land) over 27.5 years: Table A-6 of Pub. 946 gives 3.636% a year after the first, figured on Form 4562', n: '18', part: EI, label: 'Depreciation expense or depletion', name: 'depreciation', from: 'Form 4562 (Pub. 946, Table A-6)', about: rent ? `A rental house wears out, so its cost is deducted a piece at a time over 27.5 years; land never wears out and isn’t depreciated. Here, a ${usd0(rent.building)} building rented out since ${rent.placedInService}: ${usd0(rent.building)} × 3.636% = ${usd0(dep)}. The first year counts only from the middle of the month it was first rented` : 'A rental building’s cost, deducted over 27.5 years; land isn’t depreciated' }, dep);
  E({ n: '19', part: EI, label: 'Other (list)', about: 'Expenses with no line of their own' }, rent?.expenses['19']);
  E({ fill: 'Add lines 5 through 19', n: '20', part: EI, label: 'Total expenses. Add lines 5 through 19', how: '5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13 + 14 + 15 + 16 + 17 + 18 + 19', about: 'All the costs of the rental for the year' }, sum('E', ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']));
  E({ fill: 'Line 3 minus line 20: the rental’s profit, or a loss (a loss may be limited by the passive activity rules, Form 8582)', n: '21', part: EI, label: 'Subtract line 20 from line 3 (rents)', name: 'rental income or (loss)', how: '3 − 20', about: 'The rental’s profit. Depreciation often turns a rental’s cash profit into a small taxable one, or a loss' }, val('E', '3') - val('E', '20'));
  E({ fill: 'Add up line 21 of every property (losses after the passive loss limit) and copy it to Schedule 1, line 5', n: '26', part: 'Totals', label: 'Total rental real estate and royalty income or (loss)', how: '21', about: 'All the rentals together. Rent isn’t self-employment income: no Schedule SE for it' }, val('E', '21'));

  // Schedule 1: additional income and adjustments.
  const S1 = adder('S1'), P1 = 'Part I: Additional income', P2 = 'Part II: Adjustments to income';
  S1({ n: '1', part: P1, label: 'Taxable refunds, credits, or offsets of state and local income taxes', about: 'Taxable only if last year’s state tax was itemized' });
  S1({ fill: 'Copy the net profit (or loss) from Schedule C, line 31', n: '3', part: P1, label: 'Business income or (loss). Attach Schedule C', how: 'C:31', from: 'Schedule C, line 31', about: 'A sole proprietor’s profit' }, val('C', '31'));
  S1({ n: '4', part: P1, label: 'Other gains or (losses) (Form 4797)', about: 'Selling business property' });
  S1({ fill: 'Copy the total from Schedule E, line 26', n: '5', part: P1, label: 'Rental real estate, royalties, partnerships, S corporations, trusts, etc. Attach Schedule E', how: 'E:26', from: 'Schedule E, line 26', about: 'Rentals, and income passed through from partnerships and S corporations' }, val('E', '26'));
  S1({ n: '6', part: P1, label: 'Farm income or (loss). Attach Schedule F', about: 'A farm’s profit' });
  S1({ n: '7', part: P1, label: 'Unemployment compensation', from: 'Form 1099-G', about: 'Unemployment benefits are taxed' });
  S1({ n: '9', part: P1, label: 'Total other income (lines 8a through 8z)', about: 'Gambling winnings, prizes, jury duty pay and more' });
  S1({ fill: 'Add lines 1 through 7 and 9, and copy the total to Form 1040, line 8', n: '10', part: P1, label: 'Combine lines 1 through 7 and 9. This is your additional income', how: '1 + 3 + 4 + 5 + 6 + 7 + 9', about: 'Income that has no line of its own on the 1040' }, sum('S1', ['1', '3', '4', '5', '6', '7', '9']));
  S1({ n: '11', part: P2, label: 'Educator expenses', about: 'Up to $300 a teacher spends on the classroom' });
  S1({ n: '13', part: P2, label: 'Health savings account deduction (Form 8889)', about: 'HSA contributions not made through payroll' });
  S1({ fill: 'Copy Schedule SE, line 13 (half of the self-employment tax)', n: '15', part: P2, label: 'Deductible part of self-employment tax. Attach Schedule SE', how: 'SE:13', from: 'Schedule SE, line 13', about: 'Half the self-employment tax, the part an employer would have paid' }, val('SE', '13'));
  S1({ n: '16', part: P2, label: 'Self-employed SEP, SIMPLE, and qualified plans', about: 'The owner’s own retirement contributions' });
  S1({ n: '17', part: P2, label: 'Self-employed health insurance deduction', about: 'Health insurance the self-employed buy for themselves and their family' });
  S1({ n: '20', part: P2, label: 'IRA deduction', about: 'Traditional IRA contributions' });
  S1({ fill: 'From Form 1098-E (box 1): the interest paid on student loans, up to $2,500', n: '21', part: P2, label: 'Student loan interest deduction', from: 'Form 1098-E', about: 'Up to $2,500, less at higher incomes' }, Math.min(h.studentLoanInterest, r.studentLoanMax));
  S1({ fill: 'Add lines 11 through 23 and 25, and copy the total to Form 1040, line 10', n: '26', part: P2, label: 'Add lines 11 through 23 and 25. These are your adjustments to income', how: '11 + 13 + 15 + 16 + 17 + 20 + 21', about: 'Subtracted from income whether or not you itemize' }, sum('S1', ['11', '13', '15', '16', '17', '20', '21']));

  // Schedule 2: other taxes.
  const S2 = adder('S2');
  S2({ n: '3', part: 'Part I: Tax', label: 'Add lines 1z and 2 (alternative minimum tax and more)', about: 'Goes to Form 1040, line 17' });
  S2({ fill: 'Copy the self-employment tax from Schedule SE, line 12', n: '4', part: 'Part II: Other taxes', label: 'Self-employment tax. Attach Schedule SE', how: 'SE:12', from: 'Schedule SE, line 12', about: 'Self-employment tax is a tax of its own, added after the income tax' }, val('SE', '12'));
  S2({ n: '11', part: 'Part II: Other taxes', label: 'Additional Medicare Tax (Form 8959)', about: '0.9% more Medicare tax on earnings over $250,000 for a married couple' });
  S2({ n: '12', part: 'Part II: Other taxes', label: 'Net investment income tax (Form 8960)', about: '3.8% on investment income, rents included, when AGI is over $250,000 for a married couple' });
  S2({ fill: 'Add lines 4, 7 through 16, 18 and 19, and copy the total to Form 1040, line 23', n: '21', part: 'Part II: Other taxes', label: 'Add lines 4, 7 through 16, 18, and 19. These are your total other taxes', how: '4 + 11 + 12', about: 'Other taxes, added on top of the income tax' }, sum('S2', ['4', '11', '12']));

  // Form 1040.
  const F = adder('1040'), I = 'Income', T = 'Tax and credits', P = 'Payments', R = 'Refund or amount you owe';
  F({ fill: 'Add up box 1 of every W-2 you and your spouse got (one per job)', n: '1a', part: I, label: 'Total amount from Form(s) W-2, box 1', name: 'wages', from: 'W-2, box 1', about: 'Wages, salaries and tips your employers reported. Box 1 already leaves out what went into a 401(k) or a pre-tax health plan' }, h.wages);
  for (const [n, label] of [['1b', 'Household employee wages not on a W-2'], ['1c', 'Tip income not on line 1a'], ['1d', 'Medicaid waiver payments not on a W-2'], ['1e', 'Taxable dependent care benefits (Form 2441)'], ['1f', 'Employer-provided adoption benefits (Form 8839)'], ['1g', 'Wages from Form 8919'], ['1h', 'Other earned income']])
    F({ n, part: I, label, about: 'Other kinds of pay that no W-2 box 1 covered. Most families leave these empty' });
  F({ n: '1i', part: I, label: 'Nontaxable combat pay election', about: 'For soldiers in a combat zone; not added in on line 1z' });
  F({ n: '1z', part: I, label: 'Add lines 1a through 1h', how: '1a + … + 1h', about: 'All pay for work' }, sum('1040', ['1a', '1b', '1c', '1d', '1e', '1f', '1g', '1h']));
  F({ n: '2a', part: I, label: 'Tax-exempt interest', about: 'Interest from city and state bonds. Not taxed, but reported (it can change other lines)' });
  F({ fill: 'Add up box 1 of every Form 1099-INT from your banks (over $1,500 in all: list them on Schedule B)', n: '2b', part: I, label: 'Taxable interest', from: 'Form 1099-INT', about: 'Interest from bank accounts, CDs and Treasury bonds' }, h.interest);
  F({ n: '3a', part: I, label: 'Qualified dividends', about: 'The part of line 3b taxed at the lower capital-gains rates' });
  F({ n: '3b', part: I, label: 'Ordinary dividends', from: 'Form 1099-DIV', about: 'Dividends from stocks and funds' });
  F({ n: '4a', part: I, label: 'IRA distributions', about: 'Money taken out of an IRA; 4b is the part that is taxed' });
  F({ n: '4b', part: I, label: 'IRA distributions: taxable amount', about: 'A traditional IRA is taxed when it is taken out; a Roth usually isn’t' });
  F({ n: '5a', part: I, label: 'Pensions and annuities', about: 'Pension and 401(k) payouts; 5b is the taxed part' });
  F({ n: '5b', part: I, label: 'Pensions and annuities: taxable amount', about: 'The taxed part of line 5a' });
  F({ n: '6a', part: I, label: 'Social security benefits', from: 'Form SSA-1099', about: 'Social Security received; up to 85% of it is taxed when other income is high enough' });
  F({ n: '6b', part: I, label: 'Social security benefits: taxable amount', about: 'Worked out on a worksheet in the instructions' });
  F({ n: '7a', part: I, label: 'Capital gain or (loss)', from: 'Schedule D', about: 'Profit or loss from selling stocks, funds or property' });
  F({ fill: 'Fill in Schedule 1, Part I (business income, rents, unemployment, a state tax refund…) and copy its line 10', n: '8', part: I, label: 'Additional income from Schedule 1, line 10', how: 'S1:10', from: 'Schedule 1, Part I', about: 'Business income (Schedule C), rents (Schedule E), unemployment pay, state tax refunds, gambling winnings and more' }, val('S1', '10'));
  F({ fill: 'Add lines 1z, 2b, 3b, 4b, 5b, 6b, 7a and 8: every kind of income', n: '9', part: I, label: 'Add lines 1z, 2b, 3b, 4b, 5b, 6b, 7a and 8', name: 'total income', how: '1z + 2b + 3b + 4b + 5b + 6b + 7a + 8', about: 'Every kind of income, added up' }, sum('1040', ['1z', '2b', '3b', '4b', '5b', '6b', '7a', '8']));
  F({ fill: 'Fill in Schedule 1, Part II (student loan interest from Form 1098-E, half of self-employment tax, HSA and IRA contributions…) and copy its line 26', n: '10', part: I, label: 'Adjustments to income from Schedule 1, line 26', name: 'adjustments to income', how: 'S1:26', from: 'Schedule 1, Part II', about: 'Subtracted whether or not you itemize: student loan interest, HSA and traditional IRA contributions, half of self-employment tax, educator expenses' }, val('S1', '26'));
  F({ fill: 'Line 9 minus line 10: this is your adjusted gross income (AGI)', n: '11a', part: I, label: 'Subtract line 10 from line 9', name: 'adjusted gross income (AGI)', how: '9 − 10', about: 'The number many other things key off: which credits you get, how much of a deduction is phased out, your state return, financial aid' }, val('1040', '9') - val('1040', '10'));

  F({ n: '11b', part: T, label: 'Amount from line 11a (adjusted gross income)', how: '= 11a', about: 'Page 2 starts by carrying AGI over' }, val('1040', '11a'));
  F({ fill: 'The standard deduction printed beside the line for your filing status, or your itemized deductions from Schedule A if they are larger', n: '12e', part: T, label: 'Standard deduction or itemized deductions (from Schedule A)', name: 'standard deduction', from: 'the box on the form, or Schedule A', about: `A flat amount ($${r.standardDeduction.toLocaleString('en-US')} for a married couple in ${TAX_YEAR}), or itemized deductions (mortgage interest, state and local taxes, gifts to charity) if they add up to more` }, r.standardDeduction);
  // Schedule 1-A first (line 13b), because Form 8995's income limit is figured after it.
  const s1a = h.overtimePremium;

  // Form 8995: the qualified business income deduction (the simplified form, for taxable income up to $394,600 married).
  const Q = adder('F8995'), QP = 'Qualified business income deduction';
  Q({ fill: 'The business’s net profit (Schedule C, line 31) minus what’s deducted because of it: half of its self-employment tax, self-employed health insurance and retirement contributions', n: '1i', part: QP, label: 'Qualified business income or (loss), column (c)', name: 'qualified business income', how: 'C:31 − S1:15', about: `The profit of a business you own, not wages. ${rent ? 'The rental isn’t counted here: a rental counts only if it’s run as a business (the IRS’s safe harbor asks for 250 hours a year of rental services), and this one isn’t' : ''}` }, val('C', '31') - val('S1', '15'));
  Q({ n: '2', part: QP, label: 'Total qualified business income or (loss)', how: '1i', about: 'Every business together' }, val('F8995', '1i'));
  Q({ n: '4', part: QP, label: 'Total qualified business income (line 2 minus last year’s loss carried forward)', how: '2', about: 'A loss from last year is subtracted first' }, val('F8995', '2'));
  Q({ fill: 'Multiply line 4 by 20%', n: '5', part: QP, label: 'Qualified business income component. Multiply line 4 by 20% (0.20)', how: '4 × 0.2', about: 'The deduction is a fifth of the business’s income' }, val('F8995', '4') * r.qbiRate);
  Q({ n: '10', part: QP, label: 'Qualified business income deduction before the income limitation', how: '5', about: 'Plus 20% of REIT dividends and publicly traded partnership income, if any' }, val('F8995', '5'));
  Q({ fill: 'Form 1040, line 11a, minus lines 12e and 13b: taxable income before this deduction', n: '11', part: QP, label: 'Taxable income before qualified business income deduction', how: '1040:11a − 1040:12e − 1040:13b', about: 'The cap is figured on taxable income, so the deduction can never be more than a fifth of it' }, val('1040', '11a') - val('1040', '12e') - s1a);
  Q({ n: '12', part: QP, label: 'Net capital gain, plus qualified dividends', about: 'Already taxed at lower rates, so left out of the cap' });
  Q({ n: '13', part: QP, label: 'Subtract line 12 from line 11', how: '11 − 12', about: 'Ordinary taxable income' }, val('F8995', '11') - val('F8995', '12'));
  Q({ n: '14', part: QP, label: 'Income limitation. Multiply line 13 by 20% (0.20)', how: '13 × 0.2', about: 'The cap' }, val('F8995', '13') * r.qbiRate);
  Q({ fill: 'Line 10 or line 14, whichever is smaller. Copy it to Form 1040, line 13a', n: '15', part: QP, label: 'Qualified business income deduction. Enter the smaller of line 10 or line 14', name: 'qualified business income deduction', how: 'smaller of 10 and 14', about: 'Created in 2017 for owners of businesses that aren’t corporations, and made permanent by the One Big Beautiful Bill Act. It’s taken after AGI, whether you itemize or not' }, Math.min(val('F8995', '10'), val('F8995', '14')));

  F({ fill: 'If you own a business (Schedule C, a partnership, an S corporation): fill in Form 8995 (20% of the business’s income, capped at 20% of taxable income) and copy its line 15', n: '13a', part: T, label: 'Qualified business income deduction from Form 8995 or Form 8995-A', name: 'qualified business income deduction', how: 'F8995:15', from: 'Form 8995', about: 'Up to 20% of income from a business you own, such as a sole proprietorship or partnership' }, val('F8995', '15'));
  F({ fill: 'Fill in Schedule 1-A (tips, overtime, car-loan interest, the senior deduction) and copy its line 38', n: '13b', part: T, label: 'Additional deductions from Schedule 1-A, line 38', name: 'additional deductions (Schedule 1-A)', from: 'Schedule 1-A', about: `New for 2025, from the One Big Beautiful Bill Act: no tax on tips, on overtime, on car-loan interest, and an extra deduction for seniors.${s1a ? ' Here, the overtime premium' : ''}` }, s1a);
  F({ n: '14', part: T, label: 'Add lines 12e, 13a and 13b', how: '12e + 13a + 13b', about: 'All deductions' }, sum('1040', ['12e', '13a', '13b']));
  F({ fill: 'Line 11b minus line 14 (never below zero): your taxable income', n: '15', part: T, label: 'Subtract line 14 from line 11b', name: 'taxable income', how: '11b − 14', about: 'What the tax rates are applied to' }, val('1040', '11b') - val('1040', '14'));
  F({ fill: 'Look up line 15 in the Tax Table in the 1040 instructions, in the column for your filing status (from $100,000 up, use the Tax Computation Worksheet)', n: '16', part: T, label: 'Tax', name: 'tax', from: 'the Tax Table in the instructions', about: 'Found in the Tax Table for taxable income under $100,000; above that, figured from the brackets. Each rate applies only to the income inside its bracket' }, tableTax(val('1040', '15')));
  F({ n: '17', part: T, label: 'Amount from Schedule 2, line 3', how: 'S2:3', from: 'Schedule 2, Part I', about: 'The alternative minimum tax, and repaying extra health-insurance credit' }, val('S2', '3'));
  F({ n: '18', part: T, label: 'Add lines 16 and 17', how: '16 + 17', about: 'Income tax before credits' }, val('1040', '16') + val('1040', '17'));
  F({ fill: 'Fill in Schedule 8812 (each child under 17 with a Social Security number) and copy the credit', n: '19', part: T, label: 'Child tax credit or credit for other dependents (Schedule 8812)', name: 'child tax credit', from: 'Schedule 8812', about: `$${r.childCredit.toLocaleString('en-US')} for each child under 17 in ${TAX_YEAR}, less at high incomes; $500 for other dependents` }, Math.min(h.children * r.childCredit, val('1040', '18')));
  F({ n: '20', part: T, label: 'Amount from Schedule 3, line 8', from: 'Schedule 3, Part I', about: 'Other nonrefundable credits: child care, education, energy improvements, retirement saving' });
  F({ n: '21', part: T, label: 'Add lines 19 and 20', how: '19 + 20', about: 'Credits that can cut the tax to zero but not below' }, val('1040', '19') + val('1040', '20'));
  F({ n: '22', part: T, label: 'Subtract line 21 from line 18', how: '18 − 21', about: 'Income tax after credits' }, val('1040', '18') - val('1040', '21'));
  F({ fill: 'Fill in Schedule 2, Part II (self-employment tax from Schedule SE, and other taxes) and copy its line 21', n: '23', part: T, label: 'Other taxes, including self-employment tax (Schedule 2, line 21)', name: 'other taxes', how: 'S2:21', from: 'Schedule 2, Part II', about: 'Self-employment tax (Social Security and Medicare for the self-employed), the extra Medicare taxes, penalties on early retirement withdrawals. Credits don’t reduce these' }, val('S2', '21'));
  F({ fill: 'Line 22 plus line 23: your total tax for the year', n: '24', part: T, label: 'Add lines 22 and 23', name: 'total tax', how: '22 + 23', about: 'What you owe for the year, before counting what you already paid' }, val('1040', '22') + val('1040', '23'));

  F({ fill: 'Add up box 2 of every W-2', n: '25a', part: P, label: 'Federal income tax withheld: Form(s) W-2', name: 'tax withheld', from: 'W-2, box 2', about: 'Taken out of each paycheck by the employer, as set on Form W-4' }, h.withheld);
  F({ n: '25b', part: P, label: 'Federal income tax withheld: Form(s) 1099', about: 'Withheld from pensions, Social Security or other payments' });
  F({ n: '25c', part: P, label: 'Federal income tax withheld: other forms', about: 'Withheld under other forms' });
  F({ n: '25d', part: P, label: 'Add lines 25a through 25c', how: '25a + 25b + 25c', about: 'All tax withheld' }, sum('1040', ['25a', '25b', '25c']));
  F({ fill: 'Add up the estimated tax payments you sent in for the year (the four 1040-ES payments, the last one due in January) and any of last year’s refund you applied to this year', n: '26', part: P, label: `${TAX_YEAR} estimated tax payments and amount applied from ${TAX_YEAR - 1} return`, name: 'estimated tax payments', about: `Paid four times a year (for ${TAX_YEAR}: April 15, June 16, September 15, and January 15, ${TAX_YEAR + 1}) by people with income nobody withholds from: business owners, landlords, investors. Required when you expect to owe $1,000 or more after withholding and credits${h.estimated ? `. Here, four payments of ${usd0(h.estimated / 4)}` : ''}` }, h.estimated);
  F({ n: '27a', part: P, label: 'Earned income credit (EIC)', name: 'earned income credit', about: 'A refundable credit for working families with low incomes. This household’s income is too high for it' });
  F({ n: '28', part: P, label: 'Additional child tax credit (Schedule 8812)', about: 'The refundable part of the child credit, for families whose tax is smaller than the credit. Not needed here: line 18 is larger than the credit' }, Math.max(0, Math.min(h.children * r.childCredit - val('1040', '19'), h.children * 1_700)));
  F({ n: '29', part: P, label: 'American opportunity credit (Form 8863)', about: 'The refundable part of a credit for the first four years of college' });
  F({ n: '30', part: P, label: 'Refundable adoption credit (Form 8839)', about: 'New for 2025: part of the adoption credit can be refunded' });
  F({ n: '31', part: P, label: 'Amount from Schedule 3, line 15', from: 'Schedule 3, Part II', about: 'Other payments and refundable credits, such as extra Social Security withheld by two employers' });
  F({ n: '32', part: P, label: 'Add lines 27a, 28, 29, 30 and 31', how: '27a + 28 + 29 + 30 + 31', about: 'Refundable credits count like payments: they can bring a refund even with no tax' }, sum('1040', ['27a', '28', '29', '30', '31']));
  F({ fill: 'Lines 25d + 26 + 32: everything you paid during the year, plus refundable credits', n: '33', part: P, label: 'Add lines 25d, 26 and 32', name: 'total payments', how: '25d + 26 + 32', about: 'Everything paid toward the year’s tax' }, sum('1040', ['25d', '26', '32']));

  F({ fill: 'If line 33 is more than line 24: line 33 minus line 24, the amount you overpaid', n: '34', part: R, label: 'If line 33 is more than line 24, the amount you overpaid', name: 'amount overpaid', how: '33 − 24', about: 'Paid more than the tax: the difference comes back' }, val('1040', '33') - val('1040', '24'));
  F({ n: '35a', part: R, label: 'Amount of line 34 you want refunded to you', name: 'refund', how: '= 34', about: 'Sent by direct deposit (routing and account numbers on 35b–d) or, rarely now, by check' }, val('1040', '34'));
  F({ n: '36', part: R, label: `Amount of line 34 applied to your ${TAX_YEAR + 1} estimated tax`, about: 'Kept by the IRS as a first payment toward next year' });
  F({ fill: 'If line 24 is more than line 33: line 24 minus line 33, the amount you owe', n: '37', part: R, label: 'If line 24 is more than line 33, the amount you owe', name: 'amount you owe', how: '24 − 33', about: 'Paid less than the tax: due by the April deadline' }, val('1040', '24') - val('1040', '33'));
  F({ n: '38', part: R, label: 'Estimated tax penalty', about: 'For paying too little during the year: owing $1,000 or more on line 37 (and more than 10% of the tax), or not paying enough by each due date. Paying 90% of this year’s tax, or 100% of last year’s, in time avoids it' });
  // Part III is worked out first (line 4 needs it) but printed after line 31, as on the form.
  const cOrder = ['Part I: Income', 'Part II: Expenses', 'Net profit', 'Part III: Cost of goods sold', 'Part V: Other expenses'];
  const cs = L.filter(l => l.form === 'C').sort((a, b) => cOrder.indexOf(a.part) - cOrder.indexOf(b.part));
  return [...cs, ...L.filter(l => l.form !== 'C')];
}

export const RETURNS: Record<string, Line[]> = Object.fromEntries(HOUSEHOLDS.map(h => [h.id, taxReturn(h)]));
export const householdOf = (id: string) => HOUSEHOLDS.find(h => h.id === id.toLowerCase());
/** The Riveras' return, the first household. */
export const FORM = RETURNS[HOUSEHOLD.id];
export const lineOf = (n: string, f = FORM, form: FormId = '1040') => f.find(l => l.n === n && l.form === form);
// A schedule is part of a return when its bottom line has a number (Schedule SE's wage base is printed on every copy).
const TOTALS: Record<FormId, string[]> = { '1040': [], C: ['31'], SE: ['12'], E: ['26'], S1: ['10', '26'], S2: ['21'], F8995: ['15'] };
export const formsUsed = (f: Line[]) => FORM_ORDER.filter(id => id === '1040' || TOTALS[id].some(n => lineOf(n, f, id)?.value));
export const usd = usd0;
/** "S1:10" (another form's line) or "10" (a line on the same form) → the line. */
function ref(tok: string, f: Line[], form: FormId) {
  const m = /^(?:(C|SE|E|S1|S2|F8995|1040):)?(\d+[a-z]?)$/.exec(tok);
  return m ? lineOf(m[2], f, (m[1] as FormId) ?? form) : undefined;
}
const TOKEN = /(?:(?:C|SE|E|S1|S2|F8995|1040):)?\d+(?:\.\d+)?[a-z]?/g;
/** The lines a line is worked out from. */
export function inputsOf(l: Line, f = FORM): Line[] {
  return (l.how?.match(TOKEN) ?? []).map(t => ref(t, f, l.form)).filter((x): x is Line => !!x && x !== l);
}
/** "9 − 10" → "$96,400 − $1,500 = $94,900": the worked example for one line. Numbers like 0.9235 stay as they are. */
export function worked(l: Line, f = FORM): string | null {
  if (!l.how) return null;
  if (l.how.startsWith('smaller of')) { const [a, b] = inputsOf(l, f); return `the smaller of ${usd(a.value)} and ${usd(b.value)} = ${usd(l.value)}`; }
  // "If line 33 is more than line 24…" lines are left empty when it isn't.
  if (!l.value && l.label.startsWith('If ')) return null;
  // A long sum shows only the lines that have a number.
  if (/^[^−×]+$/.test(l.how) && l.how.includes('+') && !l.how.includes('…')) {
    const xs = inputsOf(l, f).filter(x => x.value);
    return xs.length > 1 ? `${xs.map(x => usd(x.value)).join(' + ')} = ${usd(l.value)}` : usd(l.value);
  }
  const expr = l.how.replace(TOKEN, t => { if (/\./.test(t) || /^0/.test(t)) return t; const x = ref(t, f, l.form); return x ? usd(x.value) : t; });
  if (l.how.startsWith('=') || expr === usd(l.value)) return usd(l.value);
  return `${expr} = ${usd(l.value)}`;
}
/** A line's code as a card writes it: "13a", "C 31", "SE 12". */
export const codeOf = (l: Line) => (l.form === '1040' ? l.n : `${l.form === 'F8995' ? '8995' : l.form} ${l.n}`);
/** A line's place, written out: "line 13a", "Schedule C, line 31". */
export const placeOf = (l: Line) => (l.form === '1040' ? `line ${l.n}` : `${FORM_NAMES[l.form]}, line ${l.n}`);

/** A card's spec: "11a", "C 31", "SE 12", "1 10" (Schedule 1), "8995 15", optionally ending in a household ("13a brooks").
 *  With no household named, the card uses the first household with a number on that line. */
export function cardLine(spec: string): { line: Line; household: Household; ret: Line[] } | null {
  const m = /^(?:(C|SE|E|S1|S2|1|2|8995|F8995)\s+)?([0-9]+[a-z]?)(?:\s+([a-z]+))?$/i.exec(spec.trim());
  if (!m) return null;
  const form = m[1] ? FORM_CODES[m[1].toUpperCase()] : '1040', n = m[2].toLowerCase();
  const hs = m[3] ? [householdOf(m[3])].filter((x): x is Household => !!x) : HOUSEHOLDS;
  const h = hs.find(x => lineOf(n, RETURNS[x.id], form)?.value) ?? hs[0];
  const line = h && lineOf(n, RETURNS[h.id], form);
  return line ? { line, household: h, ret: RETURNS[h.id] } : null;
}
/** A card's id: "1040:11a" for Form 1040 lines (kept from v1.56 so progress carries over), "1040:C:31" for the rest. */
export const cardId = (spec: string) => { const c = cardLine(spec); return c ? '1040:' + (c.line.form === '1040' ? c.line.n : `${c.line.form}:${c.line.n}`) : '1040:' + spec; };

/** A `[1040: 11a]` card: the line as printed is the question; how to fill it in is the answer. */
export const FORM_CARDS = (spec: string) => cardLine(spec)?.line.fill ?? null;
