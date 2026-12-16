// Plain-English explainers for each Dashboard card, shown in the (i) pop-up. Each entry: one line on what the card is,
// then every number on it: what it is, and how to read it. Spell out acronyms the first time. American spelling.
export interface HelpItem { term: string; what: string; read: string }
export interface Help { intro: string; items: HelpItem[] }

export const CHART_HELP: HelpItem[] = [
  { term: 'Value / % change', what: 'Value shows each number as it is. % change restarts every line at 0% at the left edge of the chart.', read: 'When a chart offers both: use Value to see the actual level (the S&P 500 at 6,900). Use % change to compare things of very different size, such as the Dow at 48,000 and the S&P at 6,900.' },
  { term: 'Start at 0', what: 'Forces the vertical axis to include zero.', read: 'Off, a chart zooms in so small moves look big. On, you see the true proportion: useful for rates, spreads and unemployment, less so for stock indexes.' },
  { term: '1D, 1M, 3M, 1Y, 5Y, Max', what: 'How far back the chart goes: day, month, three months, year, five years, and everything the source has.', read: 'Longer ranges show the trend and past crises (2008, 2020); shorter ranges show recent moves.' },
];

export const HELP: Record<string, Help> = {
  markets: {
    intro: 'The big US stock indexes: baskets of company shares that stand for "the market". Updated nightly from the last close.',
    items: [
      { term: 'S&P 500', what: 'Standard & Poor\'s index of 500 large US companies, weighted by size. The usual yardstick for "the stock market".', read: 'A rise means company values are growing overall. Long-run average gain is about 7% a year; a fall of 10% from a peak is called a correction, 20% a bear market.' },
      { term: 'Dow Jones', what: 'The Dow Jones Industrial Average: 30 big US companies, weighted by share price.', read: 'Older and narrower than the S&P 500. Moves the same direction most days.' },
      { term: 'Nasdaq', what: 'The Nasdaq Composite: about 3,000 companies listed on the Nasdaq exchange, heavy on technology.', read: 'Swings more than the others. Outpacing the S&P 500 means investors favor growth and tech.' },
      { term: 'VIX', what: 'Cboe\'s Volatility Index: how much swing options traders expect in the S&P 500 over the next 30 days. Called the "fear gauge".', read: 'Below 15 is calm, 20 to 30 is nervous, above 30 is fear (it hit 80+ in 2008 and 2020). It usually rises when stocks fall.' },
      { term: '1D, 1M, 3M, YTD, 1Y, 5Y', what: 'The percent change over the last day, month, three months, since January 1 (year to date), one year and five years.', read: 'Green is up, red is down.' },
    ],
  },
  oil: {
    intro: 'The two benchmark prices for crude oil, in dollars per barrel (42 US gallons).',
    items: [
      { term: 'WTI', what: 'West Texas Intermediate: the US benchmark, priced in Cushing, Oklahoma.', read: 'Higher oil raises gasoline and shipping costs and feeds inflation; it helps oil producers and hurts big importers.' },
      { term: 'Brent', what: 'The North Sea benchmark that sets the price for most oil traded in the rest of the world.', read: 'Usually a few dollars above WTI. A widening gap points to a supply problem in one region.' },
    ],
  },
  treasury: {
    intro: 'What the US government pays to borrow for different lengths of time. These rates anchor mortgages, car loans and corporate bonds.',
    items: [
      { term: '1 month to 30 years', what: 'The yield (annual interest rate) on Treasury bills, notes and bonds of that length.', read: 'Short rates follow the Federal Reserve; long rates reflect what investors expect for growth, inflation and government borrowing. Changes are in percentage points (0.25 = a quarter of a point).' },
      { term: 'Yield curve', what: 'The line you get by connecting short and long yields.', read: 'Normally long rates are higher than short ones. When short rates are higher (an "inverted" curve), it has often come before a recession. See the 10-year minus 2-year line on the stress card.' },
    ],
  },
  rates: {
    intro: 'Policy rates set by central banks, and the money-market and mortgage rates that follow them.',
    items: [
      { term: 'Fed funds (effective)', what: 'The rate banks charge each other for overnight loans, steered by the Federal Reserve (the Fed), the US central bank.', read: 'The Fed raises it to slow inflation and cuts it to boost jobs. It sets the base for most other US rates.' },
      { term: 'SOFR', what: 'Secured Overnight Financing Rate: the overnight cost of borrowing cash with Treasuries as collateral.', read: 'Tracks the Fed funds rate closely. A spike means cash is scarce in the system.' },
      { term: 'ECB deposit / main refi rate', what: 'The European Central Bank\'s rates: what banks earn parking cash there (deposit) and what they pay to borrow from it (main refinancing).', read: 'The ECB\'s counterpart to the Fed. The gap between the two shows how far the euro area is from the US.' },
      { term: '30-year / 15-year mortgage', what: 'The average rate on a fixed home loan of that length (Freddie Mac survey, weekly).', read: 'Higher rates mean higher monthly payments and cooler home buying.' },
    ],
  },
  cbpol: {
    intro: 'The main interest rate set by ten central banks, from the Bank for International Settlements (BIS), the central banks\' own bank.',
    items: [
      { term: 'Policy rate', what: 'The rate a central bank sets to steer borrowing costs across its economy.', read: 'Higher = tighter money (fighting inflation). Lower = looser money (supporting growth). Japan has had rates near zero for decades; Russia and Brazil run high.' },
      { term: 'Last change', what: 'The date of the most recent move and the rate before it.', read: 'A long gap means the bank is on hold. A recent move shows which way policy is turning.' },
      { term: '1Y', what: 'How many percentage points the rate moved over the past year.', read: 'Negative means rate cuts.' },
    ],
  },
  inflation: {
    intro: 'How fast US prices are rising, as a percent versus the same month a year ago ("year on year", y/y).',
    items: [
      { term: 'CPI (headline)', what: 'Consumer Price Index from the Bureau of Labor Statistics (BLS): the cost of a typical household basket.', read: '2% a year is the comfortable level. 3% to 4% squeezes budgets; over 8% (2022) is painful. Negative is deflation.' },
      { term: 'Core CPI', what: 'CPI without food and energy, which jump around.', read: 'Shows the underlying trend. If core stays high while headline falls, inflation is sticky.' },
      { term: 'PCE prices', what: 'Personal Consumption Expenditures price index from the Bureau of Economic Analysis (BEA).', read: 'Covers more spending than CPI and runs a little lower.' },
      { term: 'Core PCE', what: 'PCE without food and energy.', read: 'The Fed\'s official 2% target is for this number, so it drives rate decisions.' },
      { term: 'Month before', what: 'The prior month\'s year-on-year figure.', read: 'Shows whether inflation is speeding up or slowing down.' },
    ],
  },
  producer: {
    intro: 'Prices businesses receive for what they sell (producer prices) next to prices consumers pay. The gap shows who is absorbing cost increases.',
    items: [
      { term: 'PPI, final demand', what: 'Producer Price Index (BLS): the prices producers get for goods and services sold to final buyers, year on year.', read: 'A leading signal: costs at the factory gate often reach store shelves months later.' },
      { term: 'Core PPI', what: 'PPI without food, energy and trade margins.', read: 'The steadier version, like core CPI.' },
      { term: 'CPI (consumers)', what: 'Consumer Price Index, same as on the inflation card.', read: 'What households actually pay.' },
      { term: 'Gap: producer minus consumer inflation', what: 'Producer inflation minus consumer inflation, in percentage points (pp).', read: 'Positive: producers\' prices are rising faster than consumers\' - either profits are being squeezed or consumer prices will likely follow. Negative: producers are not passing everything on, or margins are widening.' },
    ],
  },
  jobs: {
    intro: 'The US labor market, monthly from the BLS.',
    items: [
      { term: 'Unemployment rate', what: 'Share of people in the labor force who want a job and are looking but do not have one.', read: 'Around 4% to 5% is healthy. Under 4% is very tight; above 6% means weakness. A sharp rise of half a point or more has marked recessions.' },
      { term: 'Average hourly earnings', what: 'Average pay per hour for private-sector workers, with the y/y change.', read: 'Pay growth above inflation means real raises. Very fast pay growth can push inflation up.' },
    ],
  },
  growth: {
    intro: 'Is the US economy growing, hiring and confident? Tap a row to chart it.',
    items: [
      { term: 'Real GDP growth, annualized', what: 'Gross Domestic Product: the value of everything produced, adjusted for inflation ("real"), shown as the yearly pace of the latest quarter.', read: '2% to 3% is solid. Under 0% for two quarters in a row is the usual rule of thumb for a recession.' },
      { term: 'Jobs added in the month', what: 'Change in total nonfarm payrolls (BLS), in thousands.', read: 'Around 100k to 200k a month is healthy for a growing country; near zero or negative signals trouble. It is revised later, so early figures move.' },
      { term: 'New jobless claims', what: 'People filing for unemployment benefits for the first time that week (Department of Labor), in thousands.', read: 'The fastest layoff signal. Below 250k is calm; a steady climb past 300k warns of weakening.' },
      { term: 'Job openings', what: 'JOLTS (Job Openings and Labor Turnover Survey, BLS): unfilled jobs, in thousands.', read: 'More openings than unemployed people means a tight market and upward pressure on pay.' },
      { term: 'Consumer sentiment', what: 'University of Michigan survey of how households feel about the economy (an index, 1966 = 100).', read: 'Above 90 is upbeat; below 60 is gloomy. It often moves with inflation and gas prices more than with the data.' },
    ],
  },
  credit: {
    intro: 'How much US households borrow and how well they are keeping up. From the Federal Reserve. Tap a row to chart it.',
    items: [
      { term: 'Total consumer credit', what: 'Money owed by households on cards, car loans and student loans (not mortgages), in dollars.', read: 'Rising with income is normal. Rising much faster than income means people are leaning on debt.' },
      { term: 'Revolving credit', what: 'Balances that can be carried month to month, mostly credit cards.', read: 'The most rate-sensitive piece of household debt.' },
      { term: 'Delinquency rate', what: 'Share of loan balances at commercial banks that are 30 or more days past due.', read: 'Card delinquencies around 2% to 3% are normal; above 4% shows household strain (2009 was over 6%). Rising is the early warning.' },
      { term: 'Card interest rate', what: 'Average interest rate on credit card balances that carry interest.', read: 'Above 20% is expensive debt; a high rate plus rising delinquencies is the stress pattern.' },
      { term: 'Debt payments, share of income', what: 'Household Debt Service ratio: required debt payments as a share of after-tax income.', read: 'Around 11% is typical; the 2007 peak was 13%. Higher means less cushion.' },
    ],
  },
  housing: {
    intro: 'US home prices, year on year.',
    items: [
      { term: 'Case-Shiller national index', what: 'S&P CoreLogic Case-Shiller: tracks repeat sales of the same homes, so it measures price changes, not changes in what is being sold.', read: 'Positive means homes cost more than last year. Published with about a two-month delay. Falling prices (2007-2011) preceded the financial crisis.' },
    ],
  },
  stress: {
    intro: 'The gauges bankers and traders watch for trouble in credit markets. Tap a row to chart it.',
    items: [
      { term: 'High-yield (junk) bond spread', what: 'Extra interest riskier companies pay over Treasuries (ICE BofA index), in percentage points.', read: 'About 3 to 4 is calm. Above 5 shows lenders are nervous; 8 to 20 came in 2008 and 2020. A jump is an early sign of stress.' },
      { term: 'Investment-grade spread', what: 'The same for safe, high-rated companies.', read: 'Normally 1 to 1.5. Above 2 means worry even about solid borrowers.' },
      { term: 'Yield curve: 10-year minus 2-year', what: 'The gap between the 10-year and 2-year Treasury yields, in percentage points.', read: 'Negative (inverted) has preceded most recent recessions, usually by 6 to 24 months. Positive is normal.' },
      { term: 'Financial conditions (NFCI)', what: 'Chicago Fed National Financial Conditions Index: rolls up 100+ measures of credit, leverage and risk.', read: '0 is average. Positive means tighter than average (harder to borrow); negative means looser.' },
      { term: 'Expected inflation, 10 years', what: 'The "breakeven" rate: what investors expect inflation to average over 10 years, from Treasury bonds versus inflation-protected bonds.', read: 'Near 2% means people trust the Fed. Rising well above 2.5% means they are worried.' },
    ],
  },
  liquidity: {
    intro: 'The Fed\'s balance sheet and the government\'s finances. Tap a row to chart it.',
    items: [
      { term: 'Fed balance sheet', what: 'Everything the Federal Reserve owns, mostly Treasuries and mortgage bonds, in dollars.', read: 'Growth (quantitative easing) pushes money into markets; shrinkage (quantitative tightening) pulls it out.' },
      { term: 'Overnight reverse repo', what: 'Cash that money funds park at the Fed overnight (RRP).', read: 'A large pile means extra cash with nowhere better to go; a falling balance means the cushion is being used up.' },
      { term: 'Federal debt, share of GDP', what: 'Total federal debt compared with a year of national output.', read: 'Above 100% is high. It shows ability to carry the debt, not just its size.' },
      { term: 'Federal deficit / surplus', what: 'The gap between what Washington spends and collects, as a share of GDP, for the fiscal year (negative is a deficit).', read: 'Around -3% is typical; -5% or worse in a growing economy is large.' },
      { term: 'Federal interest cost', what: 'What the government pays in interest, as a share of GDP.', read: 'Rising interest takes money from everything else in the budget.' },
    ],
  },
  fx: {
    intro: 'What the US dollar buys abroad. Federal Reserve data, published with a short delay.',
    items: [
      { term: 'US dollar index (broad)', what: 'The dollar against a basket of America\'s trading partners, 2006 = 100.', read: 'Up = stronger dollar: cheaper imports and travel abroad, but harder for US exporters and for countries that owe dollars.' },
      { term: 'Euro ($ per €)', what: 'How many dollars one euro buys.', read: 'Up = a weaker dollar versus Europe.' },
      { term: 'Yen per $', what: 'How many Japanese yen one dollar buys.', read: 'Up = a weaker yen. Above 150 has prompted Japanese officials to step in.' },
      { term: 'Yuan per $', what: 'How many Chinese yuan one dollar buys.', read: 'Up = a weaker yuan; China manages its currency tightly.' },
    ],
  },
  worldstocks: {
    intro: 'The main stock index of seven major markets, in each market\'s own currency.',
    items: [
      { term: 'Nikkei 225, Euro Stoxx 50, FTSE 100, DAX, Shanghai, Hang Seng, Sensex', what: 'Japan, the euro area, the UK, Germany, mainland China, Hong Kong and India.', read: 'Use % change to compare them. Note that currency moves are not included: a market can rise in local terms and fall in dollars.' },
    ],
  },
  commodities: {
    intro: 'Raw materials that signal fear, inflation and factory demand.',
    items: [
      { term: 'Gold', what: 'Futures price per troy ounce.', read: 'Rises when people fear inflation, war or a weak dollar. Pays no interest, so it falls when real rates rise.' },
      { term: 'Copper', what: 'Futures price per pound, nicknamed "Dr. Copper".', read: 'Used in construction, wiring and cars, so it tends to rise with global growth and fall ahead of slowdowns.' },
      { term: 'Natural gas (Henry Hub)', what: 'Price per million British thermal units (mmBtu) at the main US hub.', read: 'Drives heating and electricity costs. Very seasonal.' },
      { term: 'Bitcoin', what: 'Price of one bitcoin in dollars (Coinbase).', read: 'A risk-appetite gauge: it tends to move with stocks and falls when money gets tight.' },
    ],
  },
  world: {
    intro: 'The ten largest economies by output, compared on size, income, people, jobs and debt. Pick a measure above the chart.',
    items: [
      { term: 'GDP', what: 'Gross Domestic Product: the value of everything a country produces in a year, in current US dollars.', read: 'The standard measure of an economy\'s size.' },
      { term: 'GDP per person', what: 'GDP divided by population.', read: 'A rough guide to average income and living standards.' },
      { term: 'Unemployment', what: 'Share of the labor force without a job (International Labour Organization, ILO, estimate).', read: 'Definitions differ by country, so compare with care.' },
      { term: 'Debt and Debt % GDP', what: 'What the government, households and non-financial companies owe in total (BIS total credit statistics), and that as a share of a year of GDP.', read: 'Tap the chips to add or remove a group. Total debt above about 250% of GDP is high; household debt above 80% leaves families exposed to rate rises.' },
      { term: 'External debt', what: 'What everyone in the country owes to lenders abroad (World Bank).', read: 'Matters most for countries that borrow in foreign currency.' },
      { term: 'US federal debt', what: 'The Treasury\'s daily total, including money the government owes its own trust funds such as Social Security.', read: 'The "public" part is what investors hold; the rest is owed to government accounts.' },
    ],
  },
  population: {
    intro: 'The ten most populous countries and the world total.',
    items: [
      { term: 'Population', what: 'People living in the country (World Bank estimate).', read: 'Shows market size and labor supply.' },
      { term: 'Share', what: 'The country\'s part of world population.', read: '' },
      { term: 'Growth a year', what: 'Annual percent change in population.', read: 'Negative means shrinking (Japan, China); high growth means a young, expanding workforce but needs jobs.' },
    ],
  },
  intlInflation: {
    intro: 'Consumer price inflation in the ten largest economies, year on year (BIS).',
    items: [
      { term: 'Year on year', what: 'Percent change in consumer prices versus the same month a year earlier.', read: '2% is the usual goal in rich countries. Very high numbers (Russia, India) erode savings; negative means falling prices (deflation, as in parts of Japan and China).' },
    ],
  },
  intlJobs: {
    intro: 'Unemployment in the ten largest economies.',
    items: [
      { term: 'Unemployment rate', what: 'Share of the labor force without work. Monthly OECD figures where they exist; annual ILO estimates otherwise (marked "annual").', read: 'Definitions vary: some countries count only city jobs or only registered job seekers. Use the trend more than the exact level.' },
    ],
  },
  companies: {
    intro: 'The most valuable listed companies in the world. Two views: share price and market value.',
    items: [
      { term: 'Share price (chart)', what: 'How each company\'s share price moved over the range, as % change from the start. 1D is the last trading session in five-minute steps, from the previous close.', read: 'A sharp drop in 1D means a bad day for that company. Prices are in the company\'s own currency, so compare % change, not price.' },
      { term: 'Market value (bars)', what: 'Market capitalization: share price times the number of shares, quarter-end value.', read: 'The market\'s verdict on what a company is worth. The note shows the change from the quarter before; "new" means it just entered the list.' },
      { term: 'Global / US only', what: 'Whether to show the world\'s top companies or only the US ones among them.', read: '' },
    ],
  },
  petroleum: {
    intro: 'US trade in crude oil and petroleum products, from the Energy Information Administration (EIA).',
    items: [
      { term: 'Gross imports / exports / net imports', what: 'Barrels per day (thousands, "k b/d") brought in, sent out, and the difference.', read: 'When exports exceed imports ("net exports"), the US is a net oil exporter. The 4-week average smooths weekly noise.' },
      { term: 'Top 5 sources / destinations', what: 'The countries the US buys its oil from, or sells to, and the share of the total.', read: 'Concentration in one country is a supply risk.' },
    ],
  },
  trade: {
    intro: 'A trade report for each of the ten largest economies: goods only, from UN Comtrade (customs data) and the World Bank. Latest full year.',
    items: [
      { term: 'Exports, imports, balance', what: 'What the country sold abroad, bought from abroad, and the difference.', read: 'A negative balance is a trade deficit (buys more than it sells). Shown also as a share of GDP; a persistent deficit above 3% of GDP is large.' },
      { term: 'Products', what: 'The ten largest products by value, using HS 4-digit headings. HS = the Harmonized System, the global product code used by customs.', read: 'Much more specific than "machinery": it separates computers, chips, phones, cars, medicines and crude oil. Share is a percent of all goods.' },
      { term: 'Sectors', what: 'The same trade grouped into 15 broad sectors (energy, electronics, vehicles, food, chemicals and so on).', read: 'Shows what a country\'s economy depends on, such as energy for Russia and Saudi Arabia or electronics for Taiwan and China.' },
      { term: 'Partners', what: 'The eight countries it sells most to, or buys most from.', read: 'Heavy dependence on one partner is a risk if relations sour or demand falls.' },
      { term: 'Over time', what: 'Goods exports and imports each year (World Bank) and the balance.', read: 'Shows trends: shifts in the balance, the 2009 and 2020 collapses, and growth.' },
      { term: 'Oil', what: 'Where the country buys and sells petroleum (HS 2709 crude and 2710 refined).', read: 'Shows energy dependence and supply routes.' },
      { term: 'Caveats', what: 'Goods only (no services). Values are customs values; imports and exports are reported separately by each side, so numbers rarely match exactly. Russia has not reported since 2022.', read: '' },
    ],
  },
};
