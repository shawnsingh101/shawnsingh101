# Live topics (ongoing stories)

- **A live topic is a deck that follows Wikipedia articles** (`follows: Title; Title` and `checked: YYYY-MM-DD` in its
  front matter). It lives with its subject and is also listed under **Live topics**. Followed now: the
  Russo-Ukrainian war, the AI race and the AI models decks.
- **Two kinds of card.** Settled facts, and **"as of" cards** (`as of: November 2026` after the card), shown with their
  date. When one stops being true, rewrite it (the new state, or the old one as history: "In 2025, …"); never delete a
  card someone has learned.
- **The weekly briefing, every Wednesday**, is a scheduled Claude session running `node scripts/briefing.mjs`, which
  shows what changed in the followed articles, counting only text that has stood for a week.
  - **At most two new cards a week across all live topics**, most significant first, nothing on a quiet week. Updates
    to "as of" cards don't count.
  - It sets `checked:`, runs the audit, and opens a **pull request**; merging it is the owner's approval.
- **Wikipedia is the source of truth**, in its words: attribute disputed claims ("Ukraine says…"); casualty figures as
  ranges with whose estimate they are; no opinions of our own.

## AI models (decks/Artificial intelligence/6 AI models)

- **One deck per lab**, only milestone models: the ones that moved the frontier or changed how people use AI, never every
  version number. A card asks what made the model matter, with the date in the sentence; the answer is the model's name.
- **Every card ends with `lineup: Lab | Model`**, so its back draws that lab's whole lineup with the model lit. The models
  themselves live in `src/aimodels.ts` (one line each: name, year-month, what was new). **A new release is one line there**,
  moving the *frontier* tag to it, plus a card if it is a milestone. Mark a model `reported: true` until its date and
  claim are checked against the lab's own announcement; the back then says "(press reports)".
- **Weekly briefing**: a new model from a followed lab counts as a live-topic card (within the two-a-week limit). Update
  the lab's `asOf` in `src/aimodels.ts` and the "as of" card for its current frontier model.
- **Labs still to add**: xAI (Grok), Meta (Llama), Mistral, Alibaba (Qwen), DeepSeek.
