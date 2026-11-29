// Form 1040 line by line, with one example household flowing through every line, like an equation's worked example
// (src/equations.ts). The lines and their wording follow the IRS's 2025 Form 1040 (the return filed in 2026); the
// household's numbers are worked out here, so the form view, the cards and the lesson always agree. The tax on line 16
// follows the IRS Tax Table for taxable income under $100,000 (the tax on the middle of the $50 row), and the audit
// checks it against the figure printed in the 2025 instructions. Schedules C and E come later.

/** The example household: a married couple filing jointly with two children under 17, living in New Jersey. */
export const HOUSEHOLD = {
  name: 'Sam and Alex Rivera',
  who: 'a married couple filing jointly, two children under 17, both parents working',
  wages: 96_000,           // W-2 box 1, both jobs together
  overtimePremium: 2_000,  // the "half" of time-and-a-half included in those wages (Schedule 1-A, Part III)
  interest: 400,           // a savings account (Form 1099-INT)
  studentLoanInterest: 1_500, // paid on Alex's student loan (Form 1098-E; Schedule 1, line 21)
  withheld: 3_900,         // federal income tax withheld, W-2 box 2 of both jobs
  children: 2,
};
export const TAX_YEAR = 2025;

// 2025 figures for married filing jointly (IRS Form 1040 and its instructions, after the One Big Beautiful Bill Act).
export const RULES = {
  standardDeduction: 31_500,
  childCredit: 2_200,      // per qualifying child (Schedule 8812); up to $1,700 of it refundable as the ACTC
  brackets: [[23_850, 0.10], [96_950, 0.12], [206_700, 0.22], [394_600, 0.24], [501_050, 0.32], [751_600, 0.35], [Infinity, 0.37]] as [number, number][],
  studentLoanMax: 2_500,
};

export type Part = 'Income' | 'Tax and credits' | 'Payments' | 'Refund or amount you owe';
export interface Line {
  n: string;          // the line number as printed: "1a", "11b", "25d"
  label: string;      // the form's own words, shortened
  part: Part;
  name?: string;      // what the line is called, when it has a name a card can ask for ("adjusted gross income")
  how?: string;       // the arithmetic, in line numbers: "9 − 10"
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

/** Every line of the form, top to bottom, with the household's numbers worked out. */
export function form1040(h = HOUSEHOLD, r = RULES): Line[] {
  const L: Line[] = [];
  const v: Record<string, number> = {};
  const add = (l: Omit<Line, 'value'>, value = 0) => { v[l.n] = Math.max(0, Math.round(value)); L.push({ ...l, value: v[l.n] }); };
  const I: Part = 'Income', T: Part = 'Tax and credits', P: Part = 'Payments', R: Part = 'Refund or amount you owe';

  add({ fill: 'Add up box 1 of every W-2 you and your spouse got (one per job)', n: '1a', part: I, label: 'Total amount from Form(s) W-2, box 1', name: 'wages', from: 'W-2, box 1', about: 'Wages, salaries and tips your employers reported. Box 1 already leaves out what went into a 401(k) or a pre-tax health plan' }, h.wages);
  for (const [n, label] of [['1b', 'Household employee wages not on a W-2'], ['1c', 'Tip income not on line 1a'], ['1d', 'Medicaid waiver payments not on a W-2'], ['1e', 'Taxable dependent care benefits (Form 2441)'], ['1f', 'Employer-provided adoption benefits (Form 8839)'], ['1g', 'Wages from Form 8919'], ['1h', 'Other earned income']])
    add({ n, part: I, label, about: 'Other kinds of pay that no W-2 box 1 covered. Most families leave these empty' });
  add({ n: '1i', part: I, label: 'Nontaxable combat pay election', about: 'For soldiers in a combat zone; not added in on line 1z' });
  add({ n: '1z', part: I, label: 'Add lines 1a through 1h', how: '1a + … + 1h', about: 'All pay for work' }, ['1a', '1b', '1c', '1d', '1e', '1f', '1g', '1h'].reduce((a, k) => a + v[k], 0));
  add({ n: '2a', part: I, label: 'Tax-exempt interest', about: 'Interest from city and state bonds. Not taxed, but reported (it can change other lines)' });
  add({ fill: 'Add up box 1 of every Form 1099-INT from your banks (over $1,500 in all: list them on Schedule B)', n: '2b', part: I, label: 'Taxable interest', from: 'Form 1099-INT', about: 'Interest from bank accounts, CDs and Treasury bonds' }, h.interest);
  add({ n: '3a', part: I, label: 'Qualified dividends', about: 'The part of line 3b taxed at the lower capital-gains rates' });
  add({ n: '3b', part: I, label: 'Ordinary dividends', from: 'Form 1099-DIV', about: 'Dividends from stocks and funds' });
  add({ n: '4a', part: I, label: 'IRA distributions', about: 'Money taken out of an IRA; 4b is the part that is taxed' });
  add({ n: '4b', part: I, label: 'IRA distributions: taxable amount', about: 'A traditional IRA is taxed when it is taken out; a Roth usually isn’t' });
  add({ n: '5a', part: I, label: 'Pensions and annuities', about: 'Pension and 401(k) payouts; 5b is the taxed part' });
  add({ n: '5b', part: I, label: 'Pensions and annuities: taxable amount', about: 'The taxed part of line 5a' });
  add({ n: '6a', part: I, label: 'Social security benefits', from: 'Form SSA-1099', about: 'Social Security received; up to 85% of it is taxed when other income is high enough' });
  add({ n: '6b', part: I, label: 'Social security benefits: taxable amount', about: 'Worked out on a worksheet in the instructions' });
  add({ n: '7a', part: I, label: 'Capital gain or (loss)', from: 'Schedule D', about: 'Profit or loss from selling stocks, funds or property' });
  add({ fill: 'Fill in Schedule 1, Part I (business income, rents, unemployment, a state tax refund…) and copy its line 10', n: '8', part: I, label: 'Additional income from Schedule 1, line 10', from: 'Schedule 1, Part I', about: 'Business income (Schedule C), rents (Schedule E), unemployment pay, state tax refunds, gambling winnings and more' });
  add({ fill: 'Add lines 1z, 2b, 3b, 4b, 5b, 6b, 7a and 8: every kind of income', n: '9', part: I, label: 'Add lines 1z, 2b, 3b, 4b, 5b, 6b, 7a and 8', name: 'total income', how: '1z + 2b + 3b + 4b + 5b + 6b + 7a + 8', about: 'Every kind of income, added up' }, ['1z', '2b', '3b', '4b', '5b', '6b', '7a', '8'].reduce((a, k) => a + v[k], 0));
  add({ fill: 'Fill in Schedule 1, Part II (student loan interest from Form 1098-E, HSA and IRA contributions…) and copy its line 26', n: '10', part: I, label: 'Adjustments to income from Schedule 1, line 26', name: 'adjustments to income', from: 'Schedule 1, Part II', about: 'Subtracted whether or not you itemize: student loan interest, HSA and traditional IRA contributions, half of self-employment tax, educator expenses. Here, student loan interest' }, Math.min(h.studentLoanInterest, r.studentLoanMax));
  add({ fill: 'Line 9 minus line 10: this is your adjusted gross income (AGI)', n: '11a', part: I, label: 'Subtract line 10 from line 9', name: 'adjusted gross income (AGI)', how: '9 − 10', about: 'The number many other things key off: which credits you get, how much of a deduction is phased out, your state return, financial aid' }, v['9'] - v['10']);

  add({ n: '11b', part: T, label: 'Amount from line 11a (adjusted gross income)', how: '= 11a', about: 'Page 2 starts by carrying AGI over' }, v['11a']);
  add({ fill: 'The standard deduction printed beside the line for your filing status, or your itemized deductions from Schedule A if they are larger', n: '12e', part: T, label: 'Standard deduction or itemized deductions (from Schedule A)', name: 'standard deduction', from: 'the box on the form, or Schedule A', about: `A flat amount ($${r.standardDeduction.toLocaleString('en-US')} for a married couple in ${TAX_YEAR}), or itemized deductions (mortgage interest, state and local taxes, gifts to charity) if they add up to more` }, r.standardDeduction);
  add({ n: '13a', part: T, label: 'Qualified business income deduction (Form 8995)', about: 'Up to 20% of income from a business you own, such as a sole proprietorship or partnership' });
  add({ fill: 'Fill in Schedule 1-A (tips, overtime, car-loan interest, the senior deduction) and copy its line 38', n: '13b', part: T, label: 'Additional deductions from Schedule 1-A, line 38', name: 'additional deductions (Schedule 1-A)', from: 'Schedule 1-A', about: 'New for 2025, from the One Big Beautiful Bill Act: no tax on tips, on overtime, on car-loan interest, and an extra deduction for seniors. Here, the overtime premium' }, h.overtimePremium);
  add({ n: '14', part: T, label: 'Add lines 12e, 13a and 13b', how: '12e + 13a + 13b', about: 'All deductions' }, v['12e'] + v['13a'] + v['13b']);
  add({ fill: 'Line 11b minus line 14 (never below zero): your taxable income', n: '15', part: T, label: 'Subtract line 14 from line 11b', name: 'taxable income', how: '11b − 14', about: 'What the tax rates are applied to' }, v['11b'] - v['14']);
  add({ fill: 'Look up line 15 in the Tax Table in the 1040 instructions, in the column for your filing status (from $100,000 up, use the Tax Computation Worksheet)', n: '16', part: T, label: 'Tax', name: 'tax', from: 'the Tax Table in the instructions', about: 'Found in the Tax Table for taxable income under $100,000; above that, figured from the brackets. Each rate applies only to the income inside its bracket' }, tableTax(v['15']));
  add({ n: '17', part: T, label: 'Amount from Schedule 2, line 3', from: 'Schedule 2, Part I', about: 'The alternative minimum tax, and repaying extra health-insurance credit' });
  add({ n: '18', part: T, label: 'Add lines 16 and 17', how: '16 + 17', about: 'Income tax before credits' }, v['16'] + v['17']);
  add({ fill: 'Fill in Schedule 8812 (each child under 17 with a Social Security number) and copy the credit', n: '19', part: T, label: 'Child tax credit or credit for other dependents (Schedule 8812)', name: 'child tax credit', from: 'Schedule 8812', about: `$${r.childCredit.toLocaleString('en-US')} for each child under 17 in ${TAX_YEAR}, less at high incomes; $500 for other dependents` }, Math.min(h.children * r.childCredit, v['18']));
  add({ n: '20', part: T, label: 'Amount from Schedule 3, line 8', from: 'Schedule 3, Part I', about: 'Other nonrefundable credits: child care, education, energy improvements, retirement saving' });
  add({ n: '21', part: T, label: 'Add lines 19 and 20', how: '19 + 20', about: 'Credits that can cut the tax to zero but not below' }, v['19'] + v['20']);
  add({ n: '22', part: T, label: 'Subtract line 21 from line 18', how: '18 − 21', about: 'Income tax after credits' }, v['18'] - v['21']);
  add({ n: '23', part: T, label: 'Other taxes, including self-employment tax (Schedule 2, line 21)', from: 'Schedule 2, Part II', about: 'Self-employment tax (Social Security and Medicare for the self-employed), the extra Medicare taxes, penalties on early retirement withdrawals' });
  add({ fill: 'Line 22 plus line 23: your total tax for the year', n: '24', part: T, label: 'Add lines 22 and 23', name: 'total tax', how: '22 + 23', about: 'What you owe for the year, before counting what you already paid' }, v['22'] + v['23']);

  add({ fill: 'Add up box 2 of every W-2', n: '25a', part: P, label: 'Federal income tax withheld: Form(s) W-2', name: 'tax withheld', from: 'W-2, box 2', about: 'Taken out of each paycheck by the employer, as set on Form W-4' }, h.withheld);
  add({ n: '25b', part: P, label: 'Federal income tax withheld: Form(s) 1099', about: 'Withheld from pensions, Social Security or other payments' });
  add({ n: '25c', part: P, label: 'Federal income tax withheld: other forms', about: 'Withheld under other forms' });
  add({ n: '25d', part: P, label: 'Add lines 25a through 25c', how: '25a + 25b + 25c', about: 'All tax withheld' }, v['25a'] + v['25b'] + v['25c']);
  add({ fill: 'Add up the estimated tax payments you sent in during the year (and any refund you applied from last year)', n: '26', part: P, label: `${TAX_YEAR} estimated tax payments`, about: 'Paid four times a year by people with income nobody withholds from: the self-employed, landlords, investors' });
  add({ n: '27a', part: P, label: 'Earned income credit (EIC)', name: 'earned income credit', about: 'A refundable credit for working families with low incomes. This household’s income is too high for it' });
  add({ n: '28', part: P, label: 'Additional child tax credit (Schedule 8812)', about: 'The refundable part of the child credit, for families whose tax is smaller than the credit. Not needed here: line 18 is larger than the credit' }, Math.max(0, Math.min(h.children * r.childCredit - v['19'], h.children * 1_700)));
  add({ n: '29', part: P, label: 'American opportunity credit (Form 8863)', about: 'The refundable part of a credit for the first four years of college' });
  add({ n: '30', part: P, label: 'Refundable adoption credit (Form 8839)', about: 'New for 2025: part of the adoption credit can be refunded' });
  add({ n: '31', part: P, label: 'Amount from Schedule 3, line 15', from: 'Schedule 3, Part II', about: 'Other payments and refundable credits, such as extra Social Security withheld by two employers' });
  add({ n: '32', part: P, label: 'Add lines 27a, 28, 29, 30 and 31', how: '27a + 28 + 29 + 30 + 31', about: 'Refundable credits count like payments: they can bring a refund even with no tax' }, ['27a', '28', '29', '30', '31'].reduce((a, k) => a + v[k], 0));
  add({ fill: 'Lines 25d + 26 + 32: everything you paid during the year, plus refundable credits', n: '33', part: P, label: 'Add lines 25d, 26 and 32', name: 'total payments', how: '25d + 26 + 32', about: 'Everything paid toward the year’s tax' }, v['25d'] + v['26'] + v['32']);

  add({ fill: 'If line 33 is more than line 24: line 33 minus line 24, the amount you overpaid', n: '34', part: R, label: 'If line 33 is more than line 24, the amount you overpaid', name: 'amount overpaid', how: '33 − 24', about: 'Paid more than the tax: the difference comes back' }, v['33'] - v['24']);
  add({ n: '35a', part: R, label: 'Amount of line 34 you want refunded to you', name: 'refund', how: '= 34', about: 'Sent by direct deposit (routing and account numbers on 35b–d) or, rarely now, by check' }, v['34']);
  add({ n: '36', part: R, label: `Amount of line 34 applied to your ${TAX_YEAR + 1} estimated tax`, about: 'Kept by the IRS as a first payment toward next year' });
  add({ fill: 'If line 24 is more than line 33: line 24 minus line 33, the amount you owe', n: '37', part: R, label: 'If line 24 is more than line 33, the amount you owe', name: 'amount you owe', how: '24 − 33', about: 'Paid less than the tax: due by the April deadline' }, v['24'] - v['33']);
  add({ n: '38', part: R, label: 'Estimated tax penalty', about: 'For paying too little during the year' });
  return L;
}

export const FORM = form1040();
export const lineOf = (n: string, f = FORM) => f.find(l => l.n === n);
export const usd = (x: number) => '$' + x.toLocaleString('en-US');
/** "9 − 10" → "$96,400 − $1,500 = $94,900": the worked example for one line. */
export function worked(l: Line, f = FORM): string | null {
  if (!l.how) return null;
  const expr = l.how.replace(/\d+[a-z]?/g, m => (lineOf(m, f) ? usd(lineOf(m, f)!.value) : m));
  return (l.how.startsWith('=') ? usd(l.value) : `${expr} = ${usd(l.value)}`).replace(/^= /, '');
}

/** A `[1040: 11a]` card: the line as printed is the question; how to fill it in is the answer. */
export const FORM_CARDS = (n: string) => lineOf(n)?.fill ?? null;
