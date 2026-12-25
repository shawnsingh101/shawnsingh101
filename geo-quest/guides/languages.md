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

Aim: the owner's FSO speaking test in Hindi (target ILR 3), so speaking comes first. Folders: `1 Starter words` (both directions), `2 Everyday speaking` (English to spoken Hindi, one direction), `3 Professional topics` (words, both directions), `4 Speaking test` (argument frames, model answers one sentence per card, interview questions). All decks are open (no `depth: deep`). Forms are masculine, with the feminine in the note. A `native:` line must not end the Devanagari or the romanization with `?` (the romanization split breaks). The text is from the author's knowledge and has not been checked by a Hindi speaker or dictionary. Urdu was tried first and dropped: the owner's device had no voice for it.

## Punjabi voice

Punjabi has no device voice on most phones. Scripture lines play real recordings of Sehaj Path readers (`public/voice/pa/`, CC BY-NC-SA 4.0, non-commercial, credited). After adding verse lines, run `python3 -I scripts/gurbani-audio.py` (needs the Hugging Face token; see the script header) and commit the new clips; a line with no clip falls back to the Hindi device voice. The old machine-voice generator (`scripts/gen-punjabi-voice.py`) is obsolete. Details in ROADMAP.md.
