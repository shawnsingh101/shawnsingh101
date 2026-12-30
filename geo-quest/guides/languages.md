# Languages

Home: `decks/Languages/<Language>/`, numbered folders for the order (alphabet, then vocabulary tiers). Russian is the first; Hindi is the speaking course (see below).

- **Two cards per word, cloze both ways**: `“book” in Russian is {{кни́га|which word?}}.` and `In Russian, кни́га means {{book|in English?}}.`
  (the audit refuses front :: back cards, so a vocabulary line is written twice). Edit the `.md` files directly.
- **Every word carries `native: слово respelling (Russian)`** after each card: the word with its stress mark and a
  respelling of how it sounds, plus the speaker. Stress marks are stripped before the device voice reads the word
  (`src/components/Native.tsx`). A verb pair is two `;`-separated entries.
- **Stress is always marked** on Russian words of two or more syllables (the combining acute, U+0301). A word with ё needs no mark.
- **Gender and plural go in the note**: `Noun, feminine. Plural: кни́ги (knígi).` Say so when the ending misleads (мужчи́на, па́па).
- **Verbs come as pairs**, imperfective first, with the “I” form in the note. Adjectives are given masculine.
- **Respelling** shows how it is said, not a strict transliteration (`shto` for что, `malakó` for молоко́).
- **Headings never contain an English answer** (the audit's spoiler check): "Relatives", not "Family", over a card whose answer is "family".
- **Tiers**: Tier 1 (starter) is about 140 words; tier 2 (`3 Everyday vocabulary`, about 120) is `depth: deep`. Later tiers by frequency, each `depth: deep` so it unlocks after the one before.
- **Sources**: written from the author's knowledge; stress, plurals and verb forms should be checked against a dictionary
  (OpenRussian.org, Wiktionary; neither is reachable from the build sandbox) before a tier is called done.
- **Music**: Settings → Music, then "Folk music for Russian and Chinese" (default on): while the card on screen is in Languages or Poetry and the folder starts with Russian or Chinese, the music is folk-style plucked strings made in the browser (`startFolk` in `src/sound.ts`), otherwise the usual calm music. Not recordings and not one named song: it is composed as it plays from A minor (Russian) or the D pentatonic scale (Chinese), so it loops with no seam. To use a real recording later, it must be CC0 or public domain, credited in `public/sfx/LICENSE.txt`.

## Hindi

Aim: a speaking-only Hindi test at ILR 3, so hearing and speaking come first and reading only supports them; no handwriting. About 4,000 words by unit 12 (20 new words a day, 6 days a week, from 2026-12-28).

**Vocabulary rules** (owner, 2026-12-26): every word-meaning card has `> Example: sentence (romanization) “English”`, one per meaning, three at most (the audit checks there is at least one; each shows with its own speaker). Always try to add a photo, `![caption](commons:File.jpg)` under the card, two lines for two meanings. Look at each picture before committing it. Wikipedia's API rate-limits this sandbox; one Wikidata query-service request (image, P18, by English article title) covers a whole list.

**Listening immersion** (owner, 2026-12-28: listening and speaking matter most): after plain cards, hear a word inside a question or sentence with nothing pointing it out. Sentences come from the cards’ examples; questions with sample answers are in `src/hindiImmersion.ts` (unit 3 so far: add a few per deck with each new unit, and backfill units 1 and 2). No spaced repetition yet.

**Word count** (owner, 2026-12-28): the Languages page shows words in the app, learned and in progress (`src/vocab.ts`, `components/VocabCount.tsx`).

**Hindi goal** (owner, 2026-12-28): 1,000 hours of practice and 10,000 words learned by 2027-12-31, with daily and weekly goals (`components/HindiProgress.tsx`; time is recorded by `src/studyTime.ts`). The course plan stops at 4,000 words, so reaching the goal needs more words after unit 12.

**Tutor report** (owner, 2026-12-29): a button in the Hindi goal panel downloads a PDF a tutor can scan (`src/hindiReport.ts`), in English or all in Hindi for a tutor who speaks no English (Hindi grammar explanations in `src/hindiReportHi.ts`: add one with each new grammar deck). No name in it.

**Verb practice** (owner, 2026-12-30): one verb at a time until mastered, organized by the job each form does, not tense names; questions by voice, a full reference guide on the answer side (`src/hindiVerbs.ts`, `components/HindiVerbs.tsx`). Scaling to about 1,000 verbs (the owner’s goal): a verb is one entry in `src/hindiVerbsMore.ts` (tables come from `src/hindiConjugate.ts`; होना is hand-written), and an everyday/professional pair is one line in `src/hindiPairs.ts`. Everyday first, the professional word unlocks right after. Extra practice never changes progress.

**Numbers** (owner, 2026-12-30): its own practice (`src/hindiNumbers.ts`, `components/HindiNumbers.tsx`). In a run, a miss (key 1) goes back to the start of that ten; space or 3 goes to the next number in one press (random years and dates still flip). Digits show in both English and Devanagari.

**Speaking test practice**: `src/components/HindiSpeaking.tsx`, prompts in `src/hindiSpeaking.ts`; attempts are saved in progress (`speaking`), recordings only in the browser's database (`src/speakingStore.ts`), never in backups. Each new unit adds prompts there.

**Alphabet chart**: top of the Languages page (`src/components/HindiAlphabet.tsx`, one entry per letter or mark in `src/hindiAlphabet.ts`); a reference, not cards, so it has no progress.

Folders: `0 Script`, `1 Starter words` (both directions), `2 Unit 1`, `3 Unit 2`, `4 Unit 3` (word decks, grammar decks, listening; later units follow and the folders after them move down a number), `5 Everyday speaking` (English to spoken Hindi), `6 Professional topics` (words), `7 Speaking test` (argument frames, model answers, interview questions). The number in front only orders them. All decks are open (no `depth: deep`).

- **Words**: two cards each; `native: देवनागरी romanization (Hindi)`, neither part ending in `?`. The note gives noun gender, or for a verb the infinitive and whether it takes ने in the past, then one short example sentence. Prefer what an educated speaker says aloud; put the formal or news word in the note.
- **One word deck = one day** (about 20 words). Search all Hindi decks before adding a word.
- **Grammar**: one deck per pattern, a short `:::lesson` then 8 to 12 “Say in Hindi” cards using words already taught.
- **Listening**: `- [listen] हिंदी :: English` plus its own `native:` line (decks/README.md).
- Forms are masculine, with the feminine where it matters.
- **Checking**: words are checked for spelling, gender and meaning against the Hindi entries of English Wiktionary (the site is blocked here; a copy is on Hugging Face, `DataDock/wiktextract`, filter `lang_code` `hi`). Sentences are not checked. Everything uncertain goes in `data/hindi-review.csv` for the tutor. Never say a speaker checked something when none did.

| Weeks | Days | Decks |
| --- | --- | --- |
| 1–2 | 12 | Starter words (4 days), Unit 1 word decks (6), Professional topics (2), with Script, Unit 1 grammar and listening alongside |
| 3–4 | 12 | Unit 2 word decks, one a day, with Unit 2 grammar and listening alongside |
| 5–7 | 18 | Unit 3 word decks, one a day, with its grammar and listening alongside |

| Unit | Weeks | Topic | Grammar | Total words |
| --- | --- | --- | --- | --- |
| 1 ✓ | 1–2 | Script, sounds, introductions | Gender, plurals, है, postpositions | 240 |
| 2 ✓ | 3–4 | Daily life and work | Present tenses, सकना, चाहना, को | 480 |
| 3 ✓ | 5–7 | Telling what happened | Past tenses, ने | 840 |
| 4 | 8–9 | Plans and problems | Future, चाहिए, पड़ना, subjunctive | 1,080 |
| 5 | 10–12 | Opinions and comparisons | जो … वह clauses, compound verbs | 1,440 |
| 6 | 13–14 | American life, immigration, culture | Passive | 1,680 |
| 7 | 15–17 | Economy: jobs, prices, trade, taxes | If-then, including unreal cases | 2,040 |
| 8 | 18–19 | Economy: energy, technology, development | Causatives, participles | 2,280 |
| 9 | 20–21 | Government, elections, law, rights | Reported speech | 2,520 |
| 10 | 22–23 | Diplomacy, security, India–U.S. ties | Formal register | 2,760 |
| 11 | 24–26 | Health, schools, environment, media | Conceding and hedging | 3,120 |
| 12 | 27–33 | Niche topics and rehearsal | Repair, talking around a missing word | 4,000 |

Word mix overall: about 2,000 everyday, 1,000 connecting and abstract, 1,000 professional. From unit 5, three opinion topics per unit (to about 30), each an outline to adapt: view, reason, example, other side, conclusion, two follow-up questions.

## Punjabi voice

Punjabi has no device voice on most phones. Scripture lines play real recordings of Sehaj Path readers (`public/voice/pa/`, CC BY-NC-SA 4.0, non-commercial, credited). After adding verse lines, run `python3 -I scripts/gurbani-audio.py` (needs the Hugging Face token; see the script header) and commit the new clips; a line with no clip falls back to the Hindi device voice. The old machine-voice generator (`scripts/gen-punjabi-voice.py`) is obsolete. Details in ROADMAP.md.
