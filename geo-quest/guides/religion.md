# Religion

Rules for `decks/Religion/`. Sikhism is the first full topic; Sacred places is an older example deck.

## Sikhism: where things go

- `decks/Religion/Sikhism/1 Sri Guru Granth Sahib/`: `0 How the Granth is built` (structure), then the Granth in its own
  order: `1 Before the raags/` (Japji, So Dar, So Purakh, Sohila), `2 The raags/` (one folder per raag, in the Granth's
  order, numbered 1–31; in each, `1 Raag <name>.md`, the raag's core deck in one template: angs, sub-raags and ghars
  from the headings, mood and time "as commonly given" with the source named, authors, vars and their dhunis, one or
  two shabads; a well-known bani is a deck after it, `2 <bani>.md`), `3 After the raags/` (one deck per part in
  the Granth's order, 1–12; the swayye are two decks, Guru Arjan's Swayye Sri Mukhbak and the Swayye of the Bhatts;
  `raag: none (after the raags)`), `4 Authors/`: `1 The Gurus/` (one deck per Guru with bani, 1–6), `2 The Bhagats/`
  (one deck each, by share of lines, 1 Kabir … 15 Pipa), `3 The Bhatts` (one deck, a section per Bhatt), `4 Satta, Balwand,
  Sundar and Mardana`. An author deck: share of lines and raags from `data/sggs.json`'s authors and the database's headings
  (lines include headings, so say "share", not a hymn count), best-known banis as `[granth: …]` cards, one or two shabads,
  readings named; for a Bhagat, where they came from and their tradition "as commonly given", and a portrait only when
  Commons has it (check with `https://commons.wikimedia.org/wiki/Special:Redirect/file/<name>` with spaces written as `_`: 301 = there,
  404 = not; a name with spaces always answers 301. Surer: the API, `action=query&titles=File:…`, up to 50 names a call, with a
  User-Agent; it is sometimes rate limited from the sandbox). Authorship that is debated (the saloks headed Mardana, the shabad
  headed "Mahala 5, Surdas", which Farid) is given as each side's view.
- `decks/Religion/Sikhism/2 Banis of the Dasam Granth/`: Jaap Sahib, Tav Prasad Savaiye, Benti Chaupai and the rest of
  Nitnem's Dasam Granth banis. A separate folder **and** `granth: Dasam Granth` on the deck and on every quoted line, so
  it can never be mistaken for the Guru Granth Sahib (its lines are drawn purple and labelled). Its `angs:` anchor holds
  the Dasam Granth's page numbers (as the Shabad OS database numbers them) and is labelled Pages in the lesson. Its
  readings are **Dr. Surinder Singh Kohli** (English, `DSKO`) and **Dr. Rattan Singh Jaggi** (Punjabi, `RSJD`), the two
  Dasam Granth translations in the database; name them as the Guru Granth Sahib's translators are named.
- Sikh history is filed in History (`decks/History/History of Sikhism/`, following Wikipedia's History of Sikhism
  chapters) with `shown in: Sikhism`. A Guru's life in depth is a People deck (guides/people.md) listed in Sikhism.
- Depth goes by drilling down: Granth › part › bani › section of a bani (`depth: deep`, e.g. "Japji, pauris 1–7") ›
  line › word. Start every bani with its core deck (shape, key lines, where readings differ).

## The three-line rule

Every quoted line of Gurbani is a ```` ```gurbani ```` block (`src/gurbani.ts`, drawn by `components/Gurbani.tsx`):

```
ang: 1
bani: Japji Sahib, pauri 1
ਕਿਵ ਸਚਿਆਰਾ ਹੋਈਐ ਕਿਵ ਕੂੜੈ ਤੁਟੈ ਪਾਲਿ ॥
Kiv sachiārā hoīai kiv kūṛai tuṭai pāl.
How does one become {{true|what?}}, and how is the wall of falsehood torn down?
```

- Gurmukhi exactly as the database has it (vishraam marks `;` `,` `.` left out); transliteration; English. Several
  verses follow each other, three lines each. A blank goes in the transliteration or the English, never the Gurmukhi.
- A line that stands at two angs (the Aarti on ang 13 in Sohila and on ang 663 in Dhanasri; So Dar's shabads again in
  Asa and Gujri) can be quoted at only one of them: `data/gurbani-checked.json` keys a line by its text, so a second
  quote at another ang unchecks the first. Quote it where it stands first in the deck's story, and name the other ang.
- A block has one ang: a verse that runs over two angs is two blocks, and a second block after a card needs its own
  plain bullet above it (the audit calls a blank in an unattached block "markup left").
- A closing verse number is quoted with its first number only (`॥੪॥`, not `॥੪॥੩॥`): the audit counts the second as a
  word. A Rahao line keeps `ਰਹਾਉ` and its transliteration ends "Rahāu."
- After a card the block is that card's quote; with a blank in it, it's a card of its own, asked by the plain bullet
  above. Where the card's answer would show in the English, put the blank in the block (as above), or render the
  disputed word untranslated ("By soch, soch is not reached…") and ask about it in the cards below.
- **Checked**: `node scripts/build-sggs.mjs` finds every quoted line in the Shabad OS database at its ang and writes
  `data/gurbani-checked.json`; the audit refuses a block whose line isn't there, more than three words of Gurmukhi
  outside a block or a `native:` line, and a transliteration with a different number of words than the Gurmukhi.
  Run the script after quoting a new line (it downloads the database, about 150 MB, to the temp folder once).
- **Transliteration**, one scheme everywhere: as the line is said, not letter for letter. Long vowels with macrons
  (ā ī ū), e and o plain, ai and au for ਐ ਔ; ṛ for ੜ, ṇ for ਣ, ṅ for a nasal before k/g or at a word's end (saibhaṅ),
  ḍ ṭ for retroflex ਡ ਟ, ch for ਚ, chh for ਛ; a word's closing sihari or aunkar is not written (ਨਾਮੁ nām, ਆਦਿ ād)
  unless it is said (ਹੋਹਿ hohi, ਕਿ ki). ੴ is Ik Oaṅkār. A number standing alone in a heading stays a numeral (Mahala 1).
- **English** in our own words, never a published translation copied. Check against Manmohan Singh (SGPC), Sant Singh
  Khalsa and Prof. Sahib Singh's Darpan (all in the Shabad OS database, `asset_lines`, ids SBMS, DSSK, PSST).

## Analysis cards

- Three kinds, as a scholar reads: **literal** (what the line says), **inferential** (what an image or word implies,
  often by setting it beside another line, e.g. pauri 2's hukam beside pauri 20's "you reap what you sow"),
  **evaluative** (where readings differ, and why). Mix them; every bani deck has all three.
- Where translations differ, name whose reading is whose ("Prof. Sahib Singh reads karam as grace…; Sant Singh Khalsa
  as karma"), one card per reading, and a `>` note on what the difference changes. Never pick a side.
- Interpretive claims that are widely held ("the Rahao line is the shabad's central idea") are said as readers' claims
  ("read as", "teachers take it as"), not as facts about the text.
- Respect: a quote is never altered or shortened inside a block except with "…"; the text is always "the Guru Granth
  Sahib" or "the Granth", its pages "angs".

## Anchors

A bani deck's front matter carries `granth:`, `angs:`, `raag:` (and sub-raag), `author:` (with the Mahala), `form:`,
`ghar:`; the lesson shows them as a card at the top, and `ghar:` adds the taal it's commonly sung in with its beats
(`src/sggs.ts` TAALS, `components/Taal.tsx`). Ghar → taal is the Gurmat Sangeet table (ghar N = a taal with N claps,
SikhiWiki and SearchGurbani); only ghars 1–4 have one standard form, so 5–17 show beats and claps only. Ghar's meaning
is debated: cards say "commonly sung in".

## The map of the Granth

`data/sggs.json` (from `scripts/build-sggs.mjs`): every section's first and last ang, its lines and the ghars its
headings use; the authors' lines. `src/sggs.ts` names them (English and Gurmukhi), lists the well-known banis with
their angs (`BANIS`), and `lookup()` finds a section, bani, part or "262-296". A ```` ```granth ```` block in a lesson
draws the map (`highlight: Sukhmani Sahib` lights one); `- [granth: Sukhmani Sahib] Where in the Granth is it?` is a
card whose answer (angs and raag) comes from the data. Add a bani to `BANIS` before writing a card about it, unless it
is a section of its own: the parts after the raags (Salok Kabir, Mundavani, Raagmala…) are found by their section names.
