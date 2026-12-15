# People

Lives of individuals, one deck per person, in `decks/People/<field>/`. Each life is filed once and listed in the
subjects it belongs to with `shelves:` (Music, Art, Philosophy, Math, Science, History, Artificial intelligence…).

- **Faces come from the collection** `collections/People/0 Faces.md` (`kind: person`): portrait, birthplace with the
  flag of the time, own-language name. Add every new person there too; its headings are the movement they belong to
  ("Romantic music", "German philosophy"), not the folder, and People has no "By scene" lens.
- **The deck is a walk through the life.** Headings follow the chapters of the person's Wikipedia biography (Childhood,
  Paris, Majorca 1838–39, The last years); a heading never names a card's answer (use "Childhood", not "Prague").
- **A lesson first** (`:::lesson`): a short life in brief, a few paragraphs per chapter, with the fun stories (Chopin's
  winter at Valldemossa, Gödel's citizenship hearing). The cards then ask the places, people, works and turning points.
- **15–25 cards** a deck: places (with `related:` so the place's sheet lists the person), the people around them, the
  works, the turning points. Dates stay in the sentence. Names of places, people and works get `native:`.
- **Pictures of the place or thing the card is about**, right after that card, from Commons (check the file exists).
  Paintings still in copyright (Kline) are not copied; leave them out or hot-link the Wikipedia lead image.
- **A painter's works** get their own decks by period, and every name card carries the date, place, medium, size and museum
  on the flip: see `guides/art.md`.
- **Fair to the record**: leaders get their crimes and failures with the same care as their achievements (Mao's
  famine and Cultural Revolution; Oppenheimer's hearing).

- **Name who you mean** (owner, 2026-12-15): in a life deck, every card names its person at least once, and wherever two
  people are in the sentence (Van Gogh and Theo, Gauguin and Van Gogh) a pronoun must be clear or replaced by the name.

## Thinkers: a Life deck and an Ideas deck (the people list in QUEUE-people-ir.md)

For someone whose ideas matter as much as their life, two decks, so the owner can quiz the lives, the ideas, or one school across people.
- **Life deck**: as above, in `decks/People/<field>/`, `shelves:` their discipline.
- **Ideas deck**: in the discipline's own subject (`decks/Sociology/1 Classical theory/`), titled "Name: ideas", tagged
  `school:` (it then shows under *By school of thought*, so thinkers can be compared). A short lesson first, then
  headings that follow the thinker's argument, not the book list: the **concepts** (what each term means), the
  **mechanism** that links them, the **argument** of the key work as steps (a parts card for the whole chain), and a closing
  **Criticism and legacy** (evidence against, limits, later adaptations, kept apart from the thinker's own claims). A claim
  is attributed ("Durkheim argued"), never stated as settled fact.
- **Deep dives** (one argument in one book) are `depth: deep` decks beside the Ideas deck, written when the owner asks.
- **No bare facts for their own sake**: a date, a count or a name appears only inside what it explains (GUIDELINES §1).
- Sources: the thinker's Wikipedia article and the works themselves; claims that are contested get a note saying who disputes them.
  **Read past the biography** (owner, 2026-12-05): also the articles on the main books, the key concepts, and the episodes and
  controversies the person was part of (Foucault: *French petitions against age-of-consent laws*), and the biography's criticism
  section in full. A fact taken from none of these is either sourced elsewhere or left out, not written from memory.
- Leaders and writers: a Life deck; an Ideas or Works deck only if there is a doctrine or an oeuvre to teach (QUEUE file).
- **Works decks** (writers, filmmakers) and every card about a book, essay or film: the owner doesn't want to memorize
  who wrote what. The work is named in the card as context and the blank is the **insight**: what the work shows, argues
  or does that is worth knowing. Not "Tarkovsky's 1979 film was {{Stalker}}" but "In Tarkovsky's *Stalker* the Zone grants
  your deepest wish, not the one you say, so the Writer refuses to enter the {{Room}}". A title is an answer only when
  the card is about the title itself (what a coined phrase means). Life decks follow the same rule (from batch C1, v1.78;
  older decks still have "which book?" cards, to be reworded in a later pass).
- **Headings in Ideas decks name the theme, not the term** ("Method", "Modernity", "Inequality", not "Class, status and party"); the audit refuses a heading that contains a card's answer. Look up a person's Wikidata id before adding them to Faces (a guessed id points at someone else).
