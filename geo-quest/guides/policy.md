# Policy

- **One outline for every country: the Comparative Agendas Project (CAP).** 21 major topics, about 220 subtopics, in
  `src/policy.ts` (codes and names are CAP's; the one-line descriptions are ours). A topic is filed once, under its
  CAP major topic: `decks/Policy/<code> <Topic>/<Issue>/<n> <Country>/…` (the number prefix is the CAP code, so the
  outline keeps CAP's order). Inside a country: the landscape first, then federal, the states, a particular state, local.
- **Congress's scheme is a lens.** US decks also carry `crs:` (one of the Congressional Research Service's 32 policy
  areas; several with `;`) and show under Policy › By CRS policy area. Every deck carries `cap:` (subtopic codes, with
  `,`). The audit refuses codes and areas that don't exist.
- **The policy map** (`components/PolicyMap.tsx`) draws every bucket and lights the ones with decks. Nothing to update
  by hand: tag the deck and it appears.
- **Filing a new topic.** Find its CAP subtopic in the codebook (AI → 1709; a carbon tax → 705 if it's about the
  climate, 107 if about taxes in general; a tax change goes with its subject, per CAP's own note), make the folder under
  that major topic, tag `cap:` and `crs:`. If a topic spans several, file it where most of it sits and tag the rest.
- **What a topic covers** (the seven questions in `0 How policy works`): the problem, who decides (and preemption),
  the tools, the players, the arguments on each side in their own words, the evidence, and what's next.
- **Current facts carry `as of:`** and the deck `follows:` its Wikipedia articles, so the weekly briefing keeps it
  current. Federal and state decks are live topics; a state's deck is checked by hand (`checked:`) until Wikipedia covers it.
- **Neutral and attributed**, as in Government: say who argues what. No predictions.
- **Sources.** Check every fact before it goes on a card: Wikipedia, the White House and the Federal Register, state
  legislatures and governors, and reputable news (New Jersey Monitor, NJ Spotlight News, Lawfare, Tech Policy Press,
  Axios). From this cloud environment the .gov sites (federalregister.gov, nj.gov, njleg.state.nj.us, leg.colorado.gov,
  capitol.texas.gov, governor.ny.gov) were blocked in November 2026; Wikipedia and web search worked. Leave off a fact
  you couldn't confirm.
- **Numbers that a source updates go in data, not in the deck.** The federal budget's figures live in
  `data/budget.json` (`scripts/sync-budget.mjs`, nightly, from Treasury Fiscal Data: MTS Table 9, Debt to the Penny,
  the Daily Treasury Statement; GDP from FRED) and its cards are built from it (`src/budget.ts`), so the chart and the
  cards always agree and come back for review when a new year closes. Only the mandatory/discretionary split is
  written by hand (`split`, CBO's). api.fiscaldata.treasury.gov and fred.stlouisfed.org were reachable in November
  2026; cbo.gov, crfb.org and americanactionforum.org were not (cbo.gov still didn't resolve on 2026-11-29; congress.gov and govinfo.gov didn't either). Web search finds CBO, CRS and House Clerk pages by title, enough to confirm a figure.
- **Laws live in Government, tagged here.** A big law is filed once under Government › United States › Congress ›
  Major laws (format in guides/government.md) and tagged `cap:`/`crs:`; it lights its buckets on the policy map and
  is listed under Policy › By CRS policy area (that lens always files under Policy, whatever the deck's subject).
- **Shelves**: `shelves: Economics` lists a Policy deck under Economics › "Economics: policy".
- **State maps**: groups of states live in `src/memberships.ts` with `states: L('CA NY')` and `answer:`; the card is
  `[members: AI-FRONTIER]` (codes may contain hyphens).
- **Taxes** (`decks/Policy/1 Macroeconomics/Taxes/`): How America taxes, Tax history and major laws, A South Jersey
  township, The 1040 line by line. Tax cards that live elsewhere are shown here, not copied: the budget's revenue cards
  (`also in: How America taxes`, written in `src/budget.ts`), the One Big Beautiful Bill Act's tax cards
  (`also in: Tax history and major laws`), and the IRS deck (`shown in: Taxes`, filed under Government › Treasury).
- **A real place, unnamed.** The township deck uses one South Jersey township's own published numbers (the state's 2025
  General Tax Rates; the county's rate table for the split) without naming it, in the deck or in notes. Its rates and
  the state relief programs change every year: update them each fall, when the state publishes the new rates (the deck
  carries `checked:`).
- **The 1040 is data, not prose.** `src/form1040.ts` holds every line of the current Form 1040 (the IRS's own wording,
  shortened) and one example household; the form view, the `[1040: n]` cards and the household's numbers in the deck all
  come from it, and the audit checks the tax against the IRS Tax Table and the numbers the deck writes out. A new tax
  year: update `RULES` and the line list from the new form and instructions (irs.gov/pub/irs-pdf was reachable from the
  cloud environment in November 2026; nj.gov and county sites were not), then the numbers in the deck and audit.
  A second household (`BUSINESS_HOUSEHOLD`, the Brookses: a store and a rental) carries Schedules C, SE, E, 1, 2 and
  Form 8995; each line has a `form`, and `how` names another form's line as `C:31`. Cards: `[1040: 13a]` (Form 1040),
  `[1040: C 31]`, `[1040: SE 12]`, `[1040: E 18]`, `[1040: 1 10]` (Schedule 1), `[1040: 2 4]`, `[1040: 8995 15]`; a
  card uses the first household with a number on that line, or one named at the end (`[1040: 13a brooks]`). The audit
  checks the Brookses' Tax Table row ($58,628 → $6,558) and every number the deck writes out. Depreciation uses Pub.
  946 Table A-6's 3.636% (recovery years 2–9 only; the code refuses others). New Jersey's rules are hand-written cards
  (nj.gov was blocked; confirmed through search results quoting the state's forms and N.J.S.A. 54A:5-15).
- **Form cards teach filling in, not memorizing** (the owner's rule): a `[1040: n]` card shows the line as printed and
  asks how to fill it in; the answer is the line's `fill` (where the number comes from, or the arithmetic). Never ask
  for a line number or a line's name from memory.
- **Debates.** A contested law or issue gets one law deck in Government › Congress › Major laws (what it does, how it
  passed, title by title, the arguments) and a debate set in Policy under the CAP major topic, in a folder named for the
  issue: **1 Why the system looks like this** (history, about 15 cards), **2 The two sides** (each pro and con argument
  as a parts card with attribution, with real examples), **3 Your take**, and **4 Explain it on the street** (a
  30-second answer, a two-minute answer in five beats, and objection cards with the best reply and the concession).
  "Your take" is always labeled as the owner's view ("In the owner's view…") and never mixed into the neutral decks.
  First example: BAAJA, `decks/Policy/8 Energy/Permitting and the grid/`. Check every number against the law's text or a
  CRS summary, and when two sources differ (CRS and Wikipedia on a figure), use CRS or leave the figure off.
