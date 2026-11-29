# Games (casino games)

- **Blackjack strategy lives in one place: `src/blackjack.ts`.** The chart view, Deal me a hand, and every
  `[hand: 10S 6H | 10C]` card read it, so they can't disagree. Never type a move into a deck by hand.
- **The odds check it.** `tests/blackjack-check.ts` works out the best move for every box (6 decks, dealer hits soft 17,
  peek, double after split, split aces one card each, no resplit) and `npm run audit` fails on any box that differs.
  Print the numbers with `npx esbuild tests/blackjack-check.ts --bundle --platform=node --outfile=/tmp/bj.cjs && node /tmp/bj.cjs --print`.
  It also prints which boxes change if the dealer stands on soft 17 (it must be exactly `S17_DIFF`).
- **The owner's table**: 6 decks, the dealer hits soft 17 (assumed: the owner wasn't sure), double after split, no
  surrender. If the rules change, change `RULES`, the chart and the checker's rule together, and re-run the audit.
- **Hand cards**: cards are written rank + suit (`10S`, `AH`, `KD`); three or more cards means no doubling (the
  chart's "else" applies). The flip shows the hand's row with the dealer's card marked.
- Card pictures are hot-linked from Commons: `Playing card <suit> <rank>.svg` (Cburnett, CC BY-SA 3.0) and
  `Card back 01.svg` (LGPL); credited under the panel.
- **Craps**: payouts and house edges are standard US rules; where casinos differ (field 12 pays double or triple,
  how much odds is allowed) the card says so. The table picture's prop-bet payouts are written "for" amounts labelled
  "to", so cards never quote them.
