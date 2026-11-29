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
