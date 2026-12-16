# Economics

- **One section per course**, following its syllabus lecture by lecture: Microeconomics for Public Policy,
  Macroeconomics for Public Policy, International Trade, International Capital Markets, International Finance and
  Monetary Theory, Theory of International Political Economy, Quantitative Analysis I and II. The owner's class notes
  are the guide; lessons and cards are in our own words, in the course's notation. Notes are never committed (the repo
  is public). Each lecture: a lesson, cards, and a "going further" deck built from the course's past exams.
- **Not FSO preparation.** It serves the owner's Foreign Service (economic cone) prep, but stays a general course.
- **The equation ladder**, for each important equation, in order: its derivation (stepped; one card blanks a step, for
  understanding), the formula (blank a term), inputs and outputs (what moves it, which way), its graph (a shock: which
  curve shifts, which way; the flip animates it), and a policy scenario. Tag each with `eq:`.
- **Every equation is explained**: each `eq:` name has one definition in `equations/<Subject>.md` (formula, every
  symbol, a worked example with real numbers, computed before it's written). A new equation means a new definition in
  the same change (audited).
- **Check derivations step by step**: each line follows from the one before, the "why" describes that step, and
  superscripts and subscripts match the words (nominal vs. real, 1 vs. 2).
- **Math is KaTeX**, bundled; the audit renders every formula. Numbers in "going further" cards are computed.
- **Next**: typed math answers (MathLive), checked by the app's Python (SymPy), for problem sets.

## Dashboard alerts and reports

- **Release watch** (`scripts/release-watch.mjs`, workflow `geo-quest-release-watch.yml`): every 5 minutes in the hours US data comes out, it
  looks for a new CPI, PPI, jobs report or FOMC statement (FRED for the BLS numbers; the Fed's press feed for the Fed). On a new one it
  refreshes just those dashboard cards (`ONLY=…` fast mode of `sync-dashboard.mjs`, about a minute), emails a flash report, commits the
  numbers and redeploys. State is `data/release-state.json` (run `--seed` once so old releases don't fire).
- **Weekly briefing** (`scripts/weekly-report.mjs`, Monday): the week in markets, what was released since the last one
  (`data/report-snapshot.json`), where things stand, and a read of it all.
- **Reports** are laid out in `scripts/lib/report.mjs`. The analysis is rules-based; with the `ANTHROPIC_API_KEY` secret, Claude writes it from
  the same numbers and may use no others. Never put the recipient in the repo (it is public): secrets `SMTP_USER`, `SMTP_PASS` (a Gmail
  app password), `ALERT_TO`. With no secrets, the jobs still update the data and log what they would have sent.
- Test: `node scripts/release-watch.mjs --force=cpi --dry-run --out=DIR` (needs `NODE_USE_ENV_PROXY=1` in the cloud sandbox), then
  `node scripts/send-email.mjs DIR --dry-run`.
- Not built: BEA's GDP and PCE releases (no calendar source yet), a BLS API check (the BLS website blocks automated requests; FRED is minutes slower).
