# Roadmap: done (archived)

The Done list as it stood at v1.38. From now on, what shipped is recorded in `src/changelog.ts` only.


| Version | What |
| --- | --- |
| 1.30 | Life: the tree of life, whales and dolphins, dinosaurs, how to tell them apart |
| 1.31 | Life reorganized by the tree: domains as sections, photo → name with lineage blocks, dinosaurs by time |
| 1.32 | Programming: Python chapters 1–3 and Under the hood (the repo, Git and GitHub); code cards; practice mode (write Python, run and checked); dinosaur times from Wikipedia; Wikipedia lead images where Commons has none |
| 1.33 | Live topics: the Russo-Ukrainian war and the AI race, "as of" cards, a weekly briefing (Wednesdays) that suggests up to two cards a week as a pull request |
| 1.34 | Cybersecurity: lessons before cards, flow diagrams, Security+ lenses; How computers talk and Cryptography |
| 1.35 | Cybersecurity: no give-away cards (checked app-wide), "going further" decks, Wikipedia diagrams |
| 1.36 | Economics by course (Macro lectures 1–3), KaTeX math, derivations, graphs, Equations section |
| 1.38 | Government: the State Department (10 decks), parts cards with partial credit, bureau map cards |
| 1.37 | Macro lectures 4–9; equation cards explain every symbol with a worked example; tables in lessons |
| 1.29 | Where people are really from, with the flag of their time |
| 1.28 | Classical clean-up (Musopen recordings, bad clips removed); no borrowed pictures |
| 1.27 | Earth history: a picture of the life of each time |
| 1.26 | The answer's pronunciation everywhere; Empire of AI and the Artificial intelligence subject |
| 1.25 | Jazz musicians by scene (no audio yet); classical clips at the famous moment, more pieces, Start here |
| 1.24 | Music: classical by ear, with the composer and the whole work on the reveal |
| 1.23 | Books: essentials and deep cuts, shelved by literature and topic from shared tags |
| 1.22 | Architecture: famous buildings, styles and architects, tours of the White House, the Capitol and the Met |
| 1.21 | Search every card; study, quiz or pin a search |
| 1.20 | Streamlined app: Study and Quiz, five tabs, one row per deck |
| 1.19 | Study a whole section; History by era (the first tag lens) |
| 1.18 | Me: progress across every subject |


## Owner controls (v1.41–v1.44): build notes

Moved from ROADMAP.md when all four steps were done.

**Owner controls: edit and build inside the app** (done v1.41–v1.44; agreed with the owner, one session per step, in order). **Step 1 done
(v1.41):** Settings is a list (`src/components/Settings.tsx`: switches, popups via `Popup`, a Backup dropdown); the top
bar holds only Settings. Levels in `src/levels.ts` (gem tiers; level 1 costs 10,000 XP, each next ×1.2 rounded to 500;
weekly target = average of the last four full weeks since the first study day, rounded to 500, 5,000 in a first week),
drawn by `LevelProgress` (`src/components/Level.tsx`) at the end of sessions and quizzes and on Me. Days now record
`xp`; older days get their share of the XP total by `dailyXp()`. The answer log is `Progress.log`
(`[unixSeconds, cardId, grade 1–4, xp, 1 if quiz]`), saved under its own localStorage key `geoquest:log` and included in
backups; quiz answers on unlearned cards are logged with 0 XP (the score bonus is a day total, not a log entry).
Watch: about 3 MB a year at the owner's pace; if storage fills, move the log to IndexedDB. **Step 2 done (v1.42):**
Me has Overview | Reports (`src/views/Report.tsx`). Periods: past 24 hours (by hour, from the log), week, month, 3
months (by day), year to date, 1 year (by week), custom dates. Tiles (XP, answers, % right, new cards, days, time
studying = gaps between logged answers capped at 2 min) compare with the period before; answers, XP and days come from
`p.days` (all history), subjects, time and most-missed from the log (a note says when the log started). Save as PDF is
`window.print()` with print CSS that shows only the report on white. **Step 3 done (v1.43):** after a hand-written card
is flipped, Edit (top bar of the study screen) opens `EditCard` (`src/components/EditCard.tsx`): the card's lines from
its deck file (`cardSource` / `cardBlock` in `src/notes.ts`; every card records its bullet's `line`, checked by the
audit), a live note on whether the edit keeps progress (re-parses the deck and looks for the card's id), and Send for
review. `src/github.ts` reads the file fresh from `main`, replaces the old lines (refuses if they changed), commits to a
new `edit/<deck>-<time>` branch and opens a pull request, all from the browser with the owner's fine-grained token
(this repo only; Contents + Pull requests read/write), kept in localStorage `geoquest:github`, never in progress or
backups. Set up in the editor or Settings › Editing on GitHub (step-by-step, token checked before saving; lists edits
sent). `.github/workflows/geo-quest-audit.yml` runs the audit on every PR touching `geo-quest/`. A note card whose
fingerprint changed now keeps its FSRS state and is due at once (data facts still reset). Not yet: editing
collection cards (they come from Wikidata: fixes go in `data/collection-fixes.json`) and the lesson text. **Step 4 done (v1.44)**, so all four
steps are built: the Builder (`src/components/Builder.tsx`, pure helpers in `src/builder.ts`) opens from Library ›
New cards or deck and a deck's sheet (Add cards). Card types: cloze (words to hide + hint, or typed `{{…}}`),
question & answer (both ways), parts (2–5, cues, any order), recipe, picture; extras: picture, note, `native:`,
`source: https://…` (new: `NoteCard.link`, shown on the back). Several cards per save. Add from Wikipedia: search API,
then the page summary and Wikidata (P18 picture, P1705/P1559 native name, P225). New decks: subject (or new), section,
name, `icon:` front matter (new), first heading; files keep existing numbered folders (`newDeckFile`). Saved with
`proposeChange` (`github.ts`; creates files without `sha`, reads fresh from main, inserts at the end of the heading's
part) or as a **device deck**: `Progress.myDecks` (`{file, text}`), parsed at start-up in `notes.ts` like any deck
(the app restarts itself after saving: `reloadApp`), editable with Edit (saved locally), **Publish to GitHub** (a new
file PR; once merged the repo copy has the same id and the device copy is dropped by `PUBLISHED_DEVICE`) or Delete.
Ideas left: lessons and deck intros from the app, Wikidata collections from the app, reorder or delete cards.
1. ~~**Settings and rewards.**~~ Settings becomes a clean list: buttons that open their own popup (Theme, New cards,
   Backup, …) and sliding switches for on/off ones (sound effects, music, XP & Streaks); sound moves inside Settings.
   Backup is a dropdown: *Download backup* / *Restore from a file*. The session-complete screen gets a sleeker XP line
   with a flat gem icon. **Levels, not leagues** (owner's choice): named gem tiers (quartz, amethyst, sapphire,
   emerald, ruby, diamond…), each needing a bit more XP than the last (the owner earned ~27,000 XP in two weeks: a new
   level every week or two at first), a weekly target set from the owner's own recent weeks, and a progress bar to
   the next level at the end of study sessions and quizzes and on Me. **Also start an answer log** (every answer with
   its time, kept in progress and in backups) so step 2 has history.
2. ~~**Reports**~~ under Me: past 24 hours, week, month, 3 months, year to date, 1 year or a custom range; a dashboard of
   progress from the answer log (and daily XP totals before it); save as PDF with the browser's print-to-PDF.
3. ~~**Edit a card.**~~ An Edit button on hand-written cards opens the card's source line; saving sends it to GitHub as a
   **pull request** (owner's choice), where a GitHub Action runs `npm run audit`; the owner merges. The owner pastes a
   fine-grained GitHub token (this repo only: contents and pull requests), stored only on the device; walk them
   through creating it. Fixing an answer keeps progress; rewording the question makes a new card (say so in the editor).
4. ~~**Builder.**~~ New cards by type (cloze, front/back, parts, recipe, picture) and new decks (subject, section, name,
   icon), saved the same way. **Add from Wikipedia**: search a name, pull title, picture, description and native name
   (Wikipedia/Wikidata allow browser requests), fill the card for the owner to adjust. A `source:` link per card,
   shown on the back. **Device-only decks** (kept in progress and backups, private) for studying without Claude,
   publishable later. Remind the owner the repo is public.

## Thinker batches (moved from ROADMAP.md 2026-12-19)

Batch 2 (v1.64): Max Weber, Auguste Comte, W. E. B. Du Bois (Life in `decks/People/6 Social scientists/`) and Karl Marx
(Life in `decks/People/9 Political thinkers/`, a new folder); all four Ideas decks in `decks/Sociology/1 Classical theory/`
(`school:` Interpretive sociology, Antipositivism; Marxism, Conflict theory; Positivism; Atlanta School, Pan-Africanism).
Wikidata ids checked against Wikipedia (Comte Q12718, Du Bois Q158060, Weber Q9387, Marx Q9061) and added to Faces.
Decisions: Marx's Ideas deck sits in Sociology (his `shelves:` list Economics and Philosophy); the Life decks leave
criticism out, so Du Bois's Stalin eulogy sits in his Life deck as part of the record and the regimes-in-Marx's-name
question sits in Marx's Ideas deck with both readings; headings must not contain an answer (the audit refuses it).
Batch 3 (v1.65): Skinner, Piaget, Freud, Jung. Life decks `decks/People/6 Social scientists/5–8`; Ideas decks
`decks/Psychology/1 Major thinkers/1–4` (`school:` Behaviorism; Constructivism, Developmental psychology; Psychoanalysis,
Depth psychology; Analytical psychology, Depth psychology), so Freud and Jung compare under Depth psychology. Added the
`people` and `brain` icons (the Sociology Ideas decks had used `people`, which didn't exist and drew blank), and blurbs for
Sociology and Psychology in `src/subjects.ts`. Fixed italics in card text (`Rich` in `src/components/Code.tsx` now draws
`*italic*`, also around a blank; Lessons use the same rule). Jung's Nazi-era record and the Spielrein relationship are in
his Life deck; the Temple Grandin allegation about Skinner was left out as not established.
Batch 4 (v1.68): Lévi-Strauss and Mead, a new subject, Anthropology. Life decks `decks/People/6 Social scientists/9–10`;
Ideas decks `decks/Anthropology/1 Major thinkers/1–2` (`school:` Structuralism; Culture and personality, Cultural
relativism), `globe` icon, Anthropology blurb, `samoan` speaker code. Wikidata Q128126, Q180099 (Faces headings
Structuralism, Cultural anthropology). Sources: both Wikipedia articles (read 2026-12-04); Mead's *Culture and
Commitment* three cultures and the Arapesh/Mundugumor/Tchambuli temperaments are the standard summaries of her books,
not from the article. Her criticism (Freeman, Fortune, the covert Omaha notes, the Manus photos) is in the Ideas deck.
Batch 5 (v1.69): a new subject, International relations. Carr, Morgenthau, Waltz, Keohane: Life decks in
`decks/People/12 International relations scholars/1–4`, Ideas decks in `decks/International relations/1 Major thinkers/1–4`
(`school:` Classical realism; Neorealism, Defensive realism; Neoliberal institutionalism, Liberalism), `flag` icon, blurb,
`latvian` speaker code; Faces Q274764, Q77161, Q356069, Q544500. Reading list Part I as one deck,
`decks/International relations/2 Reading list/1 Part I The foundations.md` (a table of the ten books in the lesson, a section
per book, a Which book? section); *Man, the State, and War* is taught in Waltz's Ideas deck and shown in Part I with `also in:`.
Thin sources, marked on the cards: Betts's anthology, Braumoeller, Doyle, Howard (only the authors' articles); Ames's Sun Tzu
cards rely on the Art of War article (Yinqueshan slips). Not from Wikipedia: Morgenthau's "a Machiavelli without virtù" on
Carr (his 1948 review), Clausewitz's trinity as people / army / government (Howard–Paret wording), Keohane's
sensitivity/vulnerability, harmony/cooperation, Grieco and Mearsheimer's critiques (standard textbook content).
Carr's Life deck carries his appeasement and pro-Soviet record (Mirsky, Katyn, Orwell); his Ideas deck the critiques.
Batch 6 (v1.70): Nye, Huntington, Tickner, Wendt: Life decks in `decks/People/12 International relations scholars/5–8`,
Ideas decks in `decks/International relations/1 Major thinkers/5–8` (`school:` Neoliberal institutionalism, Liberalism;
Historical institutionalism, Conservatism; Feminism; Constructivism), `bengali` speaker code; Faces Q210362, Q19074,
Q608112, Q68578. Reading list Part II as one deck, `decks/International relations/2 Reading list/2 Part II States power and
international order.md` (13 books). Thin sources, marked on the cards: Goldstein, Hudson, Hironaka, Liberman, Barnhart (no
book article), Copeland and Fieldhouse (authors' articles only); those cards follow publishers' descriptions and common
summaries. Tickner is thin on Wikipedia: her Life deck is short, her Ideas deck follows her works as commonly summarized
(1988 reformulation of Morgenthau, multidimensional security, hegemonic masculinity, "You Just Don't Understand").
Not from Wikipedia: Nye's three-level chessboard, Huntington's three marks of professionalism and snowballing, Wendt's
500 British vs 5 North Korean weapons (standard textbook content). Huntington's Life deck carries his apartheid-era advice
and the Lang affair; his Ideas deck the critiques of the clash thesis.
Batch 7 (v1.71): Mearsheimer, Walt, Fearon, Buzan, Finnemore: Life decks in `decks/People/12 International relations scholars/9–13`,
Ideas decks in `decks/International relations/1 Major thinkers/9–13` (`school:` Offensive realism, Neorealism; Defensive realism,
Neorealism; Rational choice, Bargaining theory; Copenhagen School, English School; Constructivism); `pashto`, `dari`, `chechen`,
`kinyarwanda` speaker codes; Faces Q461830, Q535356, Q6133798, Q2634998, Q6774399 (new Faces headings Offensive realism, Rational
choice, Copenhagen School). Reading list Part III as one deck, `decks/International relations/2 Reading list/3 Part III Military
institutions.md` (21 books; core Howard, Biddle, Shaara with 8–13 cards each). Decisions: no duplicate cards for a book taught in a
thinker's deck: *The Soldier and the State* lives in Huntington's Ideas deck (`also in: Part III: Military institutions`), *The Great
Delusion* and *The Purpose of Intervention* stay in Parts I and II and are shown in Mearsheimer's and Finnemore's Ideas decks with
`also in:`. Mearsheimer's Life deck carries his Ukraine record (2014 article, Feb 2022 prediction) with his critics in a note, the
Atzmon blurb and the Noelle-Neumann affair in the lesson; Walt's the Libya column; the Epstein/Dershowitz claim about Walt's
deanship was left out as not established. Thin sources, marked on the cards: Fearon and Finnemore Life decks (short articles);
in Part III, Finer, Cohen, Brooks and Stanley, Rosen, Adamsky, Kier, van Creveld, Talmadge, Mukhopadhyay, Tuunainen (no book
article; publishers' descriptions and common summaries). Not from Wikipedia: Howard's chapter titles, Biddle's modern system,
Finer's four levels, Cohen's four statesmen and "unequal dialogue", Brooks's four attributes, Posen's Fighter Command case, Kier's
1928 conscription argument, van Creveld's mission command and replacement system, Pollack's six armies, Talmadge's four practices
and cases, Finnemore's three cases in *National Interests* and her *Rules for the World* cases (standard textbook content).
Wikipedia read through its API with a User-Agent (2026-12-05); Commons pictures checked with the API (`action=query&titles=File:…`).
Batch 8 (v1.72): reading list Part IV as one deck, `decks/International relations/2 Reading list/4 Part IV Strategy and operational
art.md` (17 books; core Schelling, 12 cards, and Pape, 9; the two *Global Logistics and Strategy* volumes share one section).
Thin sources, marked on the cards: Pape (author's article), Nolan, Hattaway and Jones, Corbett and Brodie (authors' articles),
O'Hanlon, van Creveld's *Supplying War*, Leighton and Coakley, Betts, Kapstein. Not from Wikipedia: Schelling's brute force vs the
power to hurt, commitment and the Berlin garrison, competition in risk-taking; Pape's four strategies, Japan 1945; Mahan's six
elements; Corbett's "land" point; Spykman's Rimland quote (from *The Geography of the Peace*, 1944); van Creveld on living off the
land and Rommel; Betts's operational vs structural readiness (standard textbook content). Schelling has no thinker deck; he is
not on the people list (owner's call whether to add one, with *The Strategy of Conflict* in Part VII).
Batch 9 (v1.73): Thomas Schelling (owner said yes), Life and Ideas decks numbered 14 (school: Rational choice, Bargaining
theory, Deterrence theory; Faces under Rational choice); the 11 *Arms and Influence* cards in Part IV carry `also in: Thomas
Schelling: ideas`. *The Strategy of Conflict* (Part VII #109) is taught in his Ideas deck: when Part VII is built, give it a short
section whose cards carry `also in:` rather than repeating them. Reading list Part V as one deck, `decks/International
relations/2 Reading list/5 Part V Insurgency terrorism and unconventional war.md` (21 books; 77 duplicates 62; Long's two books
share one section). Thin sources, marked on the cards: Porch, Hazelton, Long, Hoffman, Blaufarb, van Creveld, Biddle. Not from
Wikipedia: Galula and the 2006 Army manual, Summers vs Krepinevich, the "failure of imagination" phrase, Mao's fish and water,
Hazelton's, Porch's, Long's and Biddle's theses (publishers' descriptions and standard textbook content).
Batch 10 (v1.74): reading list Part VI as one deck, `decks/International relations/2 Reading list/6 Part VI Total war limited war
and political decisions.md` (14 books; core Fussell's *Wartime*, 12 cards with a parts card; Gordon and Trainor's three Iraq books
share one section, "Three books on Iraq"). Thin sources, marked on the cards: Fussell's two books, Overy, Greenfield, Morison,
Woodward, Clark, Gelb and Betts, Rich, Paret (no book article; authors' articles and common summaries). Not from Wikipedia:
Fussell's three stages of a soldier's belief, the chickenshit and euphemism chapters, the Whitman chapter title; Overy's
empire thesis and 1931 start; Greenfield on Roosevelt and Torch; Morison's Channel vs Mediterranean; the Republican Guard
escape; the 30,000-troop surge; Gelb and Betts's "not to lose" thesis; Rich's Lebensraum and New Order (standard summaries).
Wikipedia rate-limits fast fetches: one request every few seconds with a generic User-Agent works. The owner added René Girard
to the people queue (under Critical and literary theorists).
Batch 11 (v1.75): the owner supplied Betts's anthology *Conflict After the Cold War* (6th ed., 2022) as a text file in their
Google Drive (ask the owner for it; download it with the Drive connector into the scratchpad, never into the repo, which is
public). Its readings start at lines beginning "Reading N.N"; grep that first and read only the reading needed. It holds
Fukuyama, Mearsheimer, Huntington, Kagan, Waltz, Carr, Keohane and Nye, Mead, Freud, Tickner, Jervis, Galula, Mao, Lawrence,
Hazelton, Sagan, Crenshaw and others. Used so far: Part I's Betts section (rewritten, 14 cards: three visions, three phases,
"Is Strategy an Illusion?") and Part V's *Bullets Not Ballots* (Hazelton's coercion theory). Reading list Part VII as one deck,
`decks/International relations/2 Reading list/7 Part VII Nuclear weapons deterrence and existential risk.md` (23 books; Krepon,
Levi and O'Hanlon, Martin share "Treaties and limits"; *The Strategy of Conflict* is shown from Schelling's Ideas deck by
`also in:` on its Mixed motives, Meeting without talking and two Commitment cards). Code: an `also in:` line naming a deck
title with commas now matches the whole title first (`src/notes.ts`, `tests/audit-decks.ts`). Thin sources, marked: most of
Part VII except Ellsberg, Sagan's *Limits of Safety*, Kahn, Hoffman. Not from Wikipedia: Jervis's claims (superiority, risk,
status quo), Green's and Lieber and Press's theses, Ellsberg's 600 million and China, Narang's three postures and cases,
Freedman's Light Brigade line, Snyder's punishment/denial, the countervailing strategy, Kroenig's thesis, Schwartz, Betts
(standard summaries).
Batch 12 (v1.76): reading list Part VIII as one deck, `decks/International relations/2 Reading list/8 Part VIII Intelligence
threat assessment and grand strategy.md` (12 books; core Betts's *Enemies of Intelligence*, 9 cards with a parts card; the two
Oxford handbooks share "The Oxford handbooks"; Kapstein and O'Hanlon, the list's duplicates 131 and 134, are shown from Part IV by
`also in:`). A closing section, "Threat assessment in Betts's anthology", teaches the anthology's Part IX: Betts's introduction
(deterrence vs security dilemma, 1914 vs Munich), Crowe and Sanderson 1907, Henderson 1938, Beckley vs Tunsjø, Thomson's Vietnam
autopsy; Jervis's "War and Misperception" (reading 4.3) supplies four cards in the *Perception and Misperception* section and May's
conclusions. Code: `filipino` speaker code (`src/notes.ts`). Thin sources, marked: all but Wohlstetter and Pillar. Not from
Wikipedia: Betts's inevitability, false alarms, politicization dilemma and false negative/positive; *Surprise Attack*'s warning vs
response; Jervis's spiral model, cognitive consistency, lessons of history, centralization, and his Iran and Iraq verdicts;
Yarhi-Milo's indicators and cases; Freedman's Air Force estimates; Enthoven and Smith's marginal and mission budgeting (standard
summaries). Wohlstetter's TIF portrait is served as a Commons thumbnail.
Batch 13 (v1.77): the pass over the thinker decks against Betts's anthology (the owner's Drive copy, see batch 11). Each deck's
lesson now says which reading it draws on, and new cards sit under the deck's own headings: Carr (2.4 "Realism and Idealism":
three tenets, consistent realism's four gaps, ideals vs institutions, guns and butter, League sanctions, aggressive vs defensive
war), Waltz (2.5 and 7.3: safety not lust, hot and cold wars, the firm analogy, power as means, 1914 vs Suez, miscalculation vs
overreaction, the defensive ideal, de-escalation), Keohane (3.5: realist assumptions, ideal types, channels, Canada, linkage,
agenda; every Interdependence card now also shows in Nye's deck), Huntington (1.3: "What are you?", kin-country, the West and the
Rest with three responses, torn countries), Mearsheimer (1.2: new section "Europe after the Cold War"), Tickner (4.7: gendered
levels, arete, fortuna, Pateman, Sacajawea, autonomy; her source note updated), Mead (4.5: new section "War"), Freud (4.1: new
section "Einstein's question"). Left out on purpose: Tickner's "15 percent fired" figure (S. L. A. Marshall's contested study);
Freud's call for an elite of independent thinkers. No thinker decks exist for the anthology's other authors (Fukuyama, Jervis,
Doyle, Gilpin, Blainey, Mueller, Sagan...).
Batch 14 (v1.78, owner's people plan approved 2026-12-05; batches C1–W4 and homes for Ideas decks in QUEUE-people-ir.md):
C1, Saussure, Bakhtin, Derrida, Lyotard. Life decks in `decks/People/7 Critical and literary theorists/1–4`; Ideas decks in a
new subject, `decks/Critical theory/1 Major thinkers/1–4` (`school:` Structuralism, Semiotics; Dialogism; Deconstruction,
Post-structuralism; Postmodernism, Post-structuralism), `pencil` icon, blurb in `src/subjects.ts`; Faces Q13230 (under
Structuralism), Q185375, Q130631, Q193257 (new headings Dialogism, Deconstruction, Postmodernism). New rule from the owner
(guides/people.md "Works decks"): a card about a book or film teaches its insight with the title as context, never "which
book?"; applied to these Life decks too; older decks still have title-answer cards (a rewording pass later, if wanted).
Sources: Wikipedia (Saussure, Course in General Linguistics, Bakhtin, Derrida, Deconstruction, Lyotard, The Postmodern
Condition; read 2026-12-05). Thin: Saussure's life (short biography). Not from Wikipedia (standard summaries): Bakhtin's
outsidedness, the veiled-Stalin reading of *Rabelais*, Kristeva's intertextuality, Eagleton's safety valve; Derrida's
différance as differ/defer, pharmakon, Rousseau's supplement, the "center" in "Structure, Sign, and Play", Searle and
Austin, democracy to come; Habermas's "unfinished project" against Lyotard. The Bakhtin cigarette story is noted as disputed.
Batch 15 (v1.79): C2, the Frankfurt School: Horkheimer, Adorno, Marcuse, Habermas. Life decks in `decks/People/7 Critical and
literary theorists/5–8`; Ideas decks in `decks/Critical theory/1 Major thinkers/5–8` (`school:` Frankfurt School for all four, plus
Western Marxism for the first three, Freudo-Marxism for Marcuse, Discourse ethics for Habermas); Faces under a new heading,
Frankfurt School (Q76826, Q152388, Q60030, Q76357); subject blurb updated. No title-answer cards (owner confirmed 2026-12-05:
older decks may keep theirs, new ones never ask for titles). Sources: Wikipedia (the four people, *Dialectic of Enlightenment*,
*One-Dimensional Man*, *The Theory of Communicative Action*; read 2026-12-05; Habermas died 14 March 2026). Not from Wikipedia
(standard summaries): Horkheimer's Odysseus and the Sirens reading, projection theory of antisemitism; Adorno's pseudo-individuality,
regressive listening, "the whole is the false", "wrong life", education after Auschwitz, the F-scale's acquiescence critique,
Kracauer, Thomas Mann, the January 1969 police call; Marcuse's soldiers' council, letter to Heidegger, surplus repression and the
performance principle, liberating tolerance; Habermas's 1953 Heidegger article, "left fascism", the three validity claims, the
Ratzinger debate, and the critics Fraser, Mouffe and the Foucauldians.
Batch 16 (v1.80): C3, Foucault, Deleuze, Baudrillard, Butler. Life decks in `decks/People/7 Critical and literary theorists/9–12`;
Ideas decks in `decks/Critical theory/1 Major thinkers/9–12` (`school:` Post-structuralism for all; Postmodernism for Baudrillard;
Queer theory and Feminism for Butler); Faces: Baudrillard under Postmodernism, new headings Post-structuralism (Q44272, Q184226)
and Queer theory (Q219368). Butler is written with they/them. Deleuze's portrait is hosted on en.wikipedia, not Commons, so his
decks carry no picture (Faces shows it). Sources: Wikipedia (the four people, *Discipline and Punish*, *Anti-Oedipus*, *Simulacra
and Simulation*, *Gender Trouble*; read 2026-12-05; criticism sections only partly read). Not from Wikipedia (standard summaries):
Foucault's Warsaw setup, Tunisia printing press, "face drawn in sand", the great confinement and its historians' critique, the three
tools of discipline, Fraser's and the feminist critiques; Deleuze's "taking an author from behind", Foucault's "Deleuzian century",
"daddy-mommy-me", the rhizome's principles, Badiou's One, Žižek; Baudrillard's four values, Borges's map, Disneyland, silent
majority, Norris and Kellner; Butler's São Paulo effigy, "no gender identity behind the expressions", reclaimed "queer",
*Frames of War*, Nussbaum's and Bordo's charges. Left out: Foucault's 1977 age-of-consent petition (not in what was read).
Batch 17 (v1.81): C4, Said, Fanon, Beauvoir, hooks. Life decks in `decks/People/7 Critical and literary theorists/13–16`; Ideas
decks in `decks/Critical theory/1 Major thinkers/13–16` (`school:` Postcolonialism; Existentialism, Feminism; Feminism, Black
feminism); Faces under new headings Postcolonialism (Q201538, Q193670) and Feminism (Q7197, Q259507). New rule from the owner
(guides/people.md): read past the biography (the book, concept and controversy articles), and leave out what none of them says.
So this batch is written only from Wikipedia: the four people, *Orientalism*, *Culture and Imperialism*, *Black Skin, White Masks*,
*The Wretched of the Earth*, *The Second Sex*, *The Ethics of Ambiguity*, *Ain't I a Woman?*, *Feminist Theory: From Margin to
Center*, and *French petitions against age-of-consent laws* (read 2026-12-05). Left out as not in those articles: Said's contrapuntal
reading and *Mansfield Park*, Fanon's "Look, a Negro!" and Arendt's critique, hooks's oppositional gaze (named, not defined),
Beauvoir's Zaza. Also in this batch: the 1977 petitions added to the Life decks of Foucault (signed May only), Deleuze (both),
Lyotard (January), Derrida (May only) and Beauvoir (January); Foucault's critics rewritten from the article (Habermas, Fraser,
Wehler, the feminist and race critiques, Chomsky, Baudrillard), dropping the unsourced "great confinement" card.
Batch 18 (v1.82): C5, Gramsci, Žižek, Sontag, Girard, plus a fact-check of C1–C3. Life decks in `decks/People/7 Critical and
literary theorists/17–20`; Ideas decks in `decks/Critical theory/1 Major thinkers/17–19` (`school:` Western Marxism, Marxism;
Lacanian psychoanalysis, Marxism; Cultural criticism) and `decks/Anthropology/1 Major thinkers/3 René Girard` (`school:` Mimetic
theory; Girard's Life deck also shelved under Anthropology and Religion); Faces under new headings Western Marxism (Q83003),
Lacanian theory (Q184750), Cultural criticism (Q152824), Mimetic theory (Q129228). Written only from Wikipedia (the four people and
their book and concept articles: cultural hegemony, organic intellectual, war of position, passive revolution; Žižek's works and
reception; *Against Interpretation*, *Notes on "Camp"*, *On Photography*, *Illness as Metaphor*, *Regarding the Pain of Others*;
mimetic theory, scapegoat mechanism; read 2026-12-05). Fact-check (owner, 2026-12-05): every card in the twelve C1–C3 decks was
compared with the person, book and concept articles; wrong details fixed, and the "Not from Wikipedia" items listed under
batches 14–16 above were either found in an article or cut (cut, among others: Bakhtin's veiled Stalin and Eagleton's safety
valve, Derrida's democracy to come, Adorno's "the whole is the false" and "wrong life", Marcuse's surplus repression and
performance principle and his letter to Heidegger, Habermas's "left fascism", Foucault's "face drawn in sand" and history of the
present); in C3 also Deleuze's desire as factory and the drifters at Vincennes, Baudrillard's *America* card,
Montparnasse burial, stucco angel and Disneyland argument, Butler's "no gender identity behind the expressions", failed copies,
reclaimed "queer" and the witch effigy). Not added yet: the checkers' "missing" lists (e.g. Deleuze's *Logic of Sense* and
univocity, Baudrillard's symbolic exchange and four stages of the sign, Butler's *Undoing Gender* and 2024 remarks on 7 October);
offer them to the owner as a later top-up.
Batch 19 (v1.83): L1, Lenin, Trotsky, Stalin, Luxemburg. Owner's order (2026-12-06): L1, L2, W1–W4, then Nietzsche by book
(plan in QUEUE-people-ir.md). Life decks in `decks/People/5 Political leaders/3–6`; Ideas decks in a new subject,
`decks/Political thought/3 Marxism and communism/1–3` (Lenin, Trotsky, Luxemburg; `school:` Leninism, Trotskyism, Luxemburgism, each
with Marxism; `flag` icon, blurb in `src/subjects.ts`; folder number 3 leaves room for the classical and liberal thinkers of T1–T2).
Decisions: Stalin gets a Life deck only (the queue lists doctrine decks for Lenin, Trotsky, Mao, Castro, Che, Ho Chi Minh), with
socialism in one country taught there; Luxemburg gets an Ideas deck (a theorist first). Faces: Luxemburg Q7231 under Marxism,
new heading Bolshevism (Lenin Q1394, Trotsky Q33391, Stalin Q855), ids read from the Wikipedia articles. Written only from Wikipedia
(the four people; Leninism, What Is to Be Done?, Imperialism the Highest Stage of Capitalism, The State and Revolution, April Theses,
Vanguardism, Democratic centralism, Permanent revolution, Uneven and combined development, The Revolution Betrayed; read 2026-12-06).
Pictures: lead images from Commons, checked to exist. Wikipedia's API rate-limits fast: fetch with pauses and retries.
Batch 20 (v1.84): L2. Mao Ideas deck (`school:` Maoism, Marxism) at `Political thought/3 Marxism and communism/4`, with a
pointer line added to his Life deck; Ho Chi Minh, Castro, Che: Life decks `People/5 Political leaders/7–9`, Ideas decks
`Political thought/3 Marxism and communism/5–7` (`school:` Ho Chi Minh Thought, Castroism, Guevarism, each with Marxism). Faces:
new headings Vietnamese communism (Ho Q36014) and Cuban Revolution (Castro Q11256, Che Q5809). Sources: the four people, Maoism, On
Contradiction, On Practice, Mass line, People's war, New Democracy, Continuous Revolution Theory, Three Worlds Theory, Ho Chi Minh
Thought, his declaration of independence, Land reform in North Vietnam, History Will Absolve Me, P.M. affair (Words to the
Intellectuals), Cuban medical internationalism, Foco, Guevarism, Guerrilla Warfare (book). The Castroism article is empty on
Wikipedia, so Castro's ideas come from the Ideology and Legacy sections of his article.
Batch 21 (v1.85): W1, Pushkin, Gogol, Tolstoy, Dostoevsky. Life decks `People/8 Writers and filmmakers/1–4` (`shelves:`
Literature); Works decks in a new subject, `decks/Literature/1 Russian literature/1–4` (title "Name: works", `book` icon, `school:`
the movement; blurb in `src/subjects.ts`). Works decks teach what happens in each book and what critics said; a work's title is
never the answer. Faces: new heading Russian literature (Pushkin Q7200, Gogol Q43718, Tolstoy Q7243, Dostoevsky Q991). Sources:
the four people and the articles on their main works (Onegin, Bronze Horseman, Queen of Spades, Captain's Daughter, Dead Souls,
Overcoat, Nose, Government Inspector, Taras Bulba, Dikanka, War and Peace, Anna Karenina, Ivan Ilyich, Kreutzer Sonata, Kingdom of
God, What Is Art?, Crime and Punishment, Notes from Underground, Brothers Karamazov, Grand Inquisitor; read 2026-12-06).
Batch 22 (v1.86): W2, Chekhov, Bulgakov, Nabokov, Solzhenitsyn. Life decks `People/8 Writers and filmmakers/5–8`, Works decks
`Literature/1 Russian literature/5–8`, same rules as batch 21. Faces: added under Russian literature (Chekhov Q5685, Bulgakov Q835,
Nabokov Q36591, Solzhenitsyn Q34474). Sources: the four people and the articles on their main works (Chekhov's gun, Seagull, Uncle
Vanya, Three Sisters, Cherry Orchard, Lady with the Dog, Ward No. 6, Master and Margarita, Heart of a Dog, White Guard, Lolita,
Pale Fire, Speak Memory, One Day, Gulag Archipelago, Cancer Ward,
First Circle, Red Wheel; read 2026-12-06).
Batch 23 (v1.87): W3, Borges, Pynchon, Bukowski, Tarkovsky. Life decks `People/8 Writers and filmmakers/9–12` (Tarkovsky
`shelves:` Film). Works decks `Literature/2 Latin American literature/1` (Borges) and `Literature/3 American literature/1–2`
(Pynchon, Bukowski); Tarkovsky's films open a new subject, `decks/Film/1 Soviet cinema/1` (title "Name: films", new `film`
icon in `src/components/Icons.tsx`, blurb in `src/subjects.ts`). Faces: new headings Modern literature (Borges Q909, Pynchon
Q35155, Bukowski Q76409) and Film (Tarkovsky Q853). Sources: the four people and the articles on their works (Ficciones,
The Aleph, Library of Babel, Tlön, Pierre Menard, Funes, Garden of Forking Paths, V., Lot 49, Gravity's Rainbow, Mason &
Dixon, Inherent Vice, Post Office, Factotum, Ham on Rye, Women, Ivan's Childhood, Andrei Rublev, Solaris, Mirror, Stalker,
Nostalghia, The Sacrifice, Sculpting in Time; read 2026-12-06).
Batch 24 (v1.88): W4, Loos, Wilder, Chayefsky, Kaufman. Life decks `People/8 Writers and filmmakers/13–16` (Loos
`shelves:` Film, Literature; the others Film). Works decks `Literature/3 American literature/3` (Loos) and
`Film/2 American cinema/1–3` (Wilder, Chayefsky, Kaufman). Faces under Film: Loos Q272088, Wilder Q51547, Chayefsky
Q180251, Kaufman Q312751. Sources: the four people and the articles on their works (Gentlemen Prefer Blondes, Double
Indemnity, Sunset Boulevard, Ace in the Hole, Some Like It Hot, The Apartment, Marty, The Hospital, Network, Being John
Malkovich, Adaptation, Eternal Sunshine, Synecdoche New York, Anomalisa; read 2026-12-06).
Batch 25 (v1.89): N1, Nietzsche by book. `decks/Philosophy/1 Friedrich Nietzsche/1–3` (The Birth of Tragedy, Untimely
Meditations, Human, All Too Human), `school:` Existentialism, Perspectivism, title "Nietzsche: <book>"; Philosophy blurb in
`src/subjects.ts`. Sources: Wikipedia (the three books, Apollonian and Dionysian, David Strauss, Friedrich Nietzsche,
Philosophy of Friedrich Nietzsche) and the books on Project Gutenberg (51356, 51710, 38226, 38145; www.gutenberg.org now in
the environment's allowed hosts). Read 2026-12-06.
Next: the later Nietzsche books (Daybreak, The Gay Science, Zarathustra, ...) when the owner asks; otherwise the other tracks in
QUEUE-people-ir.md. The International relations course plan
below waits until after. The owner reviews batches 2–18. Open: Faces portraits for the new people need the nightly collection sync;
Marx is alone in folder 9 (row or wait?).


## Older subjects (moved from ROADMAP.md 2026-12-19)

**Sikhism** (v1.58–v1.62, new topic under Religion; guides/religion.md): the Guru Granth Sahib in its own order, Sikh history
from Wikipedia's History of Sikhism, Nitnem's Dasam Granth banis kept apart. Built for it: the ```` ```gurbani ```` block
(Gurmukhi, transliteration, English, with the ang; every line checked against the Shabad OS database by
`scripts/build-sggs.mjs` → `data/gurbani-checked.json`, refused by the audit otherwise; Dasam Granth lines purple and
labelled), the map of the Granth (`data/sggs.json`, `src/sggs.ts`, ```` ```granth ```` in lessons, `[granth: …]` cards),
the ghar → taal table with beats, claps and waves (```` ```taal ````, `ghar:` anchor), and a bani's anchors atop its
lesson (`granth`, `angs`, `raag`, `author`, `form`, `ghar`). Decisions: English in our own words; where Prof. Sahib
Singh, Manmohan Singh and Sant Singh Khalsa differ, one card per reading, named; transliteration hand-written to the
guide's scheme (word count checked); ghar 5–17 shown as beats and claps only (no standard form). The owner's plan, one
step per session, each ending with a pull request and the text to paste into the next session:
1. ~~Structure, map, three-line rule, How the Granth is built (62 cards), Japji Sahib (103 cards)~~ (v1.58).
2. ~~So Dar, So Purakh, Sohila; History of Sikhism, chapter 1~~ (v1.59): `1 Before the raags/` 2 So Dar, 3 So Purakh,
   4 Sohila (anchors, a table of where each shabad stands again in its raag, literal/inferential/evaluative cards);
   `decks/History/History of Sikhism/1 Early modern (1469–1708).md` (Wikipedia's chapter title; one section per Guru,
   portraits from each Guru's Wikipedia lead image on Commons, a Which Guru? section with Gurmukhi names; `shown in:
   Sikhism`). Decisions: the headings on angs 8–13 name no ghar, so So Dar's `ghar: 1` is the one its first shabad
   carries at ang 347 (said in the lesson), So Purakh and Sohila say "none named"; a compound verse number (॥੪॥੩॥)
   fails the word count, so quote it with the first number only (guides/religion.md). No new `BANIS` entries were
   needed. Facts Wikipedia's chapter leaves out were kept to the standard ones (1606 at Lahore, 1675, Vaisakhi 1699,
   Chamkaur, Nanded 1708, Baba Bakale).
3. ~~After the raags and the Dasam Granth's Nitnem banis~~ (v1.60): `3 After the raags/` 1–12 (Salok Sahaskriti,
   Gatha, Phunhe, Chaubole, Salok Kabir, Salok Farid, Swayye Sri Mukhbak, Swayye of the Bhatts, Salok Vaaran te
   Vadheek, Salok Mahala 9, Mundavani, Raagmala; 409 cards) and `2 Banis of the Dasam Granth/` (Jaap Sahib, Tav Prasad
   Savaiye, Benti Chaupai; 105 cards). Decisions: the Swayye are two decks (the Guru's own and the Bhatts'); no `BANIS`
   entries were needed, since every part after the raags is its own section; Raagmala's place is given as each side's
   view plus the Rehat Maryada's ruling, one card each; the Dasam Granth decks name Kohli and Jaggi (the database's two
   translations) and their `angs:` anchor is labelled Pages; Benti Chaupai is the core 377–401, with the Rehras dohra
   (page 290) quoted and the longer traditions mentioned, not quoted. Code: lessons now render `*italic*` (it had shown
   raw asterisks in about 60 decks, the earlier Sikhism lessons among them). Counts per author follow the database's
   headings (Farid 130 with 3 of Guru Amar Das and 8 of Guru Arjan; Kabir 243 with 1 and 5; Vadheek 152).
4. ~~The raags~~ (v1.61): `2 The raags/` 1 Sri … 31 Jaijavanti, each `1 Raag <name>.md` (one template: angs, place in
   order, sub-raags and ghars from the headings, mood, time where a source gives one, Gurus and Bhagats, vars and their
   dhunis, one or two shabads; 10–22 cards each), and five bani decks inside their raags: Sukhmani Sahib (Gauri), Asa di
   Var (Asa), Anand Sahib (Ramkali), Laavan (Suhi), Alahniyan (Vadhans) (33–45 cards each; about 670 cards in all). Decisions: Gauri's
   headings name no ghar (checked: none from ang 151 to 346), said on a card; Laavan carry `ghar: 1` (the chhant heading
   above them) and Alahniyan `ghar: 5`; the other banis name none. Moods are Wikipedia's *Sikh music* list (the list
   SikhiWiki gives); times from SearchGurbani's and SikhiWiki's time tables as quoted in search results, since
   sikhiwiki.org, searchgurbani.com and fandom.com were blocked from this environment. A line standing at two angs can
   be checked at only one (the Aarti: Dhanasri quotes another shabad instead; rule in guides/religion.md). No new
   `BANIS` entries were needed. Not built: By raag / By author lenses (ask the owner).
5. ~~Authors and History chapters 2–8~~ (v1.62): `4 Authors/` 1 The Gurus (six decks), 2 The Bhagats (fifteen, by
   share: Kabir … Pipa), 3 The Bhatts (one deck, a section each), 4 Satta, Balwand, Sundar and Mardana (about 330 cards);
   `decks/History/History of Sikhism/` 2–8 with Wikipedia's chapter titles (Late modern age 1708–1748 … Present day
   1978–present; about 180 cards), `shown in: Sikhism`. Decisions: shares are the database's lines (headings included),
   given as shares, not hymn counts (only Guru Nanak's commonly cited 974 is used); the database files Mardana's saloks
   under Guru Nanak and the "Mahala 5, Surdas" shabad under Surdas, so both are given as each reading's view; the
   Bhatts are one deck, not eleven; Chhota Ghallughara and the SGPC are placed by date (chapters 3 and 6), where
   Wikipedia's chapters put them a chapter off; contested death tolls are given as the official count plus "others
   higher". New `BANIS`: Majh ki Var, Bavan Akhri (Kabir), Patti (Guru Nanak), Ghoriaan, Ramkali ki Var (Satta and
   Balwand). Code: `marathi`, `rajasthani`, `braj` speaker codes (src/notes.ts). The Laavan deck moved from a stray
   `19 Suhi/` folder into `15 Suhi/`. Pictures checked on Commons with Special:Redirect/file (rule in the guide).
Next: deep dives where the owner points. Proposed, in order: (a) Guru Nanak as a People deck (life, udasis, Kartarpur;
guides/people.md), listed in Sikhism; (b) Japji Sahib by sections (`depth: deep`: pauris 1–7, 8–15, 16–27, 28–38);
(c) Sukhmani Sahib by ashtpadi groups; (d) Kabir's Bavan Akhri and Salok Kabir in depth; (e) a word deck (hukam, nām,
haumai, gurmukh/manmukh, sahaj, nadar), each word with its lines across the Granth; (f) By raag / By author lenses.
Open: times are still missing for 11 raags (Gauri, Vadhans, Jaitsri, Bairari, Tilang, Gond, Mali Gaura, Maru, Tukhari,
Kedara, Kalyan): sikhiwiki.org and searchgurbani.com were unreachable again on 2026-11-30 (DNS from the fetch tool, 403
from the sandbox proxy), so the owner was asked to paste SikhiWiki's "Timings For Gurbani Raag" table. The moods in the
raag decks match Wikipedia's *Sikh music* list (read 2026-11-30); SikhiWiki's own wording not yet compared. The
landing page's What's new is clamped to two lines.

**Policy** (v1.53–v1.57, new subject; guides/policy.md): CAP's 21 topics as the outline (`src/policy.ts`), CRS's 32 areas as a
lens, the policy map on the subject page, state maps (`[members:]` with `states:`). Done: How policy works (seven
questions, the tools of government); **step 1, AI policy › United States**: The landscape, Federal, What the states
are doing, New Jersey (all checked November 2026); **step 2, the federal budget** (v1.54): `BudgetChart` on the Policy
and Economics pages (spending and revenue columns on one scale, the deficit as the gap; by category or by kind; the
debt against the limit), `data/budget.json` synced nightly by `scripts/sync-budget.mjs` (Treasury MTS Table 9, Debt to
the Penny, DTS debt limit; GDP from FRED), decks How the budget works (hand-written) and The numbers (built from the
data, `[budget: spending|revenue|kinds]` cards). Filed at Policy › Macroeconomics › The federal budget without a country
folder, as the owner named it. Open: the mandatory/discretionary split is CBO's February 2026 estimate (cbo.gov was
blocked, again on 2026-11-29); replace `split` in `data/budget.json` with CBO's final FY2026 split when it can be read. The owner's plan, one
step per session, each ending with a pull request and the text to paste into the next session:
1. ~~Skeleton + AI policy~~ (v1.53).
2. ~~The US federal budget as a picture~~ (v1.54).
3. ~~Big bills, broken down~~ (v1.55): `decks/Government/1 United States/4 Congress/`: Funding the government now
   (live; FY2027: no bill law, the CR to Dec 11, 2026; FY2026's shutdowns), Major laws › One Big Beautiful Bill Act and
   NDAA for fiscal year 2026 (with FY2027's status). The format is in guides/government.md. The CRS lens now always
   files under Policy. Budget cards shown in these decks with `also in:`. Next bills when the owner names them; Funding the
   government now updated 2026-12-12 (v1.129.1): Congress passed H.R. 1520 on December 11 (CR to March 19, 2027;
   full-year Military Construction–VA and Legislative Branch); the president's signature wasn't reported yet, so
   confirm it and check again right after March 19, 2027.
4. ~~Taxes~~ (v1.56): `decks/Policy/1 Macroeconomics/Taxes/` (How America taxes, Tax history and major laws, A South
   Jersey township, The 1040 line by line) and `decks/Government/1 United States/5 Department of the Treasury/The IRS`
   (`shown in: Taxes`, a new front-matter key). New: `src/form1040.ts` + `components/Form1040.tsx`, the 2025 Form 1040
   with the Rivera family flowing through every line (```` ```form1040 ```` in the lesson, `[1040: n]` cards); the audit
   checks the tax against the IRS Tax Table. Checked 2026-11-29. Open: the township's county/township/school split
   (0.634 / 0.903 / 1.812 + library 0.049, open space 0.042 = 3.440) is from the county's rate table as republished;
   the state's list confirms only the 3.440 total (nj.gov blocked): ask the owner to compare with a 2025 bill. Stay NJ's
   2026 tiers ($6,500 under $100,000, then less up to $200,000) are from news reports of the June 2026 budget; the exact
   tier amounts above $100,000 were left off the cards. Next: step 5.
5. ~~Business and rental income on the 1040~~ (v1.57): `decks/Policy/1 Macroeconomics/Taxes/5 Business and rental
   income.md` (lesson, 54 cards) and a second household in `src/form1040.ts`, Jordan and Casey Brooks (a convenience
   store as a sole proprietorship, a W-2 job, a rental house): Schedule C → SE → E → 1 → 2 → Form 8995 → 1040, one tab
   per form in the form view, a household switch, `[1040: C 31]`-style cards. Checked 2026-11-29 against the 2025 IRS
   forms and instructions (irs.gov/pub/irs-prior/…--2025.pdf; the current irs-pdf copies of Schedules C and SE are
   already 2026). NJ cards: NJ-BUS-1 (lines 18 and 23 of the 2025 NJ-1040, from search results), no QBI deduction, losses
   stay in their category, estimated tax over $400; nj.gov still blocked. Not done, and why: CBO's final FY2026 split
   (cbo.gov still blocked; its Monthly Budget Review summary of Nov 9, 2026 exists, but no search result gives the
   mandatory/discretionary split, so `split` is unchanged); Funding the government now (the December 11 deadline is
   still ahead on 2026-11-29).
6. **An employer's taxes** (proposed): payroll (Forms W-2, 941 and 940; Social Security, Medicare and unemployment tax,
   what's withheld and what the employer adds), New Jersey's NJ-927/WR-30 and sales tax (ST-50), as the Brooks store's
   payroll and register; and selling a rental (depreciation recapture, Form 4797). First: check Funding the government
   now after December 11, 2026, and replace `split` in `data/budget.json` with CBO's final FY2026 figures if cbo.gov
   can be read.
Ideas: AI policy for other countries (EU AI Act, China), local AI policy, a "which bucket?" card type.

**Games** (v1.52, new subject): Games › Casino games. Blackjack: basic strategy in `src/blackjack.ts`, checked
against the odds by the audit (guides/games.md); a panel on the Games page with Deal me a hand and the color chart;
`[hand: …]` cards with Commons card pictures; How blackjack works (lesson) and Basic strategy decks. Craps: How craps
works (lesson, table picture, dice) and Craps bets. Rules assumed: dealer hits soft 17 (owner unsure), no surrender,
double after split. Next: a payout drill for craps (odds and place bets, numbers that change each time: queue #2),
a Card games section if the owner wants poker or others; confirm hits/stands soft 17 at the owner's casino.

**People** (v1.50, new subject): one deck per life (lesson + 14–22 cards) under Composers, Painters, Philosophers,
Scientists and mathematicians, Political leaders; listed in other subjects with `shelves:` (guides/people.md). Done:
Mozart, Chopin, Mahler, Van Gogh, Kline, Kant, Nietzsche, von Neumann, Oppenheimer, Gödel, Hassabis, Mao, Havel; a
Faces collection (`collections/People/0 Faces.md`) filled by the nightly sync. Next: check Faces after the first sync
(origins: Kant → Prussia, today Russia; Gödel, von Neumann → Austria-Hungary); missing pictures (Kant's Critique,
Zarathustra, Gödel with Einstein, Los Alamos, AlphaFold, the Mozart family); more people as the owner names them.
**Painters** (v1.166): Van Gogh in depth in `decks/People/2 Painters/2 Van Gogh by period/` (6 decks by period: life cards from Wikipedia's article plus 51 paintings, each with a metadata note on the flip, rule in `guides/art.md`); Gauguin's life deck and 15-painting deck (`3`, `4`). Unverified: Commons file names (rate-limited while checking; copied from Wikipedia pages) and the Dutch/French titles in `native:` lines. Next: Gauguin by period (Brittany, Martinique, Arles, Tahiti, Marquesas) with more paintings and a deeper life; then Monet, Cézanne, Picasso; apply the metadata rule to the Art collections. **v1.167:** Gauguin by period (`3 Gauguin by period/`, 7 decks) and the pronoun fix; Impressionism: `decks/Art/1 Impressionism/` (origins and exhibitions, how they painted, who was who) and `decks/People/3 Impressionists/` (a life deck and a paintings-by-period deck, with date/place/size/museum notes, for Manet, Monet, Renoir, Degas, Pissarro, Morisot, Sisley, Cassatt, Cézanne; numbered 1–18). Sources: Wikipedia raw articles for each painter and Impressionism (read 2026-12-15); painting sizes, dates and picture file names from Wikidata (P2048/P2049/P571/P18; sizes recorded in mm were converted to cm); places and months from memory or the articles. Unverified: Commons file names (Commons rate-limited with HTTP 429; Wikidata/Wikipedia names), the French titles in `native:` lines (from memory), and places/dates marked c. Not built: the Impressionist periods in more than one deck per painter, Caillebotte, Bazille, Guillaumin, Gonzalès, Bracquemond, Durand-Ruel decks; Franz Kline's pronouns. Next: Caillebotte, Bazille, Guillaumin, Gonzalès, Bracquemond; Seurat, Signac, Toulouse-Lautrec; Picasso.

**Government** (v1.38, v1.45). Done: United States › Foundations (Declaration, Constitution, Bill of Rights, amendments
11–27, the three branches as org charts, who runs foreign policy), Department of State (11 decks, incl. the June 2026 org
chart), Department of Defense (what it is, organization and combatant commands, who leads it now: live). International
organizations and treaties (how treaties work, membership map, UN family, landmark treaties, the US and the world now:
live). New card types: ```` ```org ```` org charts, `[members:]`/`[whose:]` maps (`src/memberships.ts`). Next: Congress
in depth (how a bill becomes law, committees, leadership), the presidency (EOP, NSC org chart, executive orders), the
courts (landmark cases), other departments as org charts (Treasury, Justice, Homeland Security); more treaty maps
(ICC, NPT parties, Commonwealth); then **Law** as its own subject. Unverified as of Nov 2026: the Army Chief of Staff and
Chief of Space Operations (left out), the UN Secretary-General race (being decided).

**Astronomy** (new, v1.45): Science › Astronomy follows the owner's 30-chapter outline (`decks/Science/README.md`).
Done: chapter 4 sections 5–7 (Moon phases, tides, eclipses). Next: 4.1–4.4 (sky coordinates, seasons, time, calendar),
then chapters 1–3; later the star chart on the map engine (queue #5). Cards are original (NASA, NOAA, Wikipedia,
Commons pictures); the OpenStax PDF only sets coverage and order.

**Life** (started): the tree of life files the sections. Done: whales and dolphins, dinosaurs, the **blue whale** deep
dive (v1.45, Wikipedia + Spying on Whales cards shown in it). Next: more species deep dives, birds with calls, trees and
plants, The Rise and Fall of the Dinosaurs (send the PDF).

**Home systems** (v1.46–v1.49): `decks/Home systems/`, one folder per system in the owner's order. Done: foundation
decks for all seven systems with Commons photos, **Tools**, and the whole of *How Your House Works* (Charlie Wing, 4th
ed.) as deep dives, one chapter per system (guides/home-systems.md › Following the book): **v1.47** Plumbing (two new
core decks, four deep decks); **v1.48** Lights and alarms, Heating, Heating rooms, Cooling, Air quality (new core
deck), the kitchen and laundry appliances; **v1.49** Windows and doors, Foundation and Framing deep dives (drainage cards
also in Drainage and grading, radon also in Air quality), two new systems with a core and deep decks, `9 Solar home`
and `10 Outdoor equipment` (generator cards also in Distribution and Life safety), and in `8 Tools` A home tool bag,
Batteries, Fasteners and Adhesives. 21 drawn SVG figures in `public/figures/home/`. Parts 1–3 went out as one pull
request from `claude/eloquent-maxwell-3lvcm5`. **Next: labelled diagrams (queue #1)**, turning the drawn figures into
tap-the-part cards. Small loose end: the Home systems blurb in `src/subjects.ts` still lists seven systems.

**Physics and Calculus**: Done: Units and Measurement, Vectors, Limits/Derivatives/Integrals (v1.40). Next: Chapter 3
Motion Along a Straight Line with calculus beside it. No OpenStax text, figures or assessments.

**Economics**: Macro lectures 1–17 done (10–17 from the topic list, not the notes: check against the notes when shared).
Next: International Trade, International Finance, Micro, Capital Markets, IPE, Econometrics.

**Cybersecurity**: all nine parts built (v1.39). Next: deepen parts 2 and 4–9, Commons diagrams, a network-map card.

**Programming**: Python chapters 1–3 and Under the hood (repo, Git). Next: Decisions, Loops, Functions; Data and the sync.

**Cocktails** (v1.39). Next: wine from the same study guide. **Books**: The Changing World Order needs its Wikidata id.

**Classical music**: Essential themes, 63 clips so far; next free recordings from Musopen and Commons only.

