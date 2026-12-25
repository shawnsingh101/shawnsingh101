# Languages

Home: `decks/Languages/<Language>/`, numbered folders for the order (alphabet, then vocabulary tiers). Russian is the first; Urdu is a five-word test (see below).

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

## Urdu

Aim: the owner's FSO language test in Urdu, speaking (target ILR 3), so vocabulary is public affairs and discussion topics rather than tourist words. `1 Test words` only checks that the speaker button works (the device voice, `ur`); do not build more until the owner has heard it. `native: حکومت hukoomat (Urdu)`; gender and plural in the note. Words are from the author's knowledge, not yet checked against a dictionary.

## Punjabi voice

Punjabi has no device voice on most phones. Scripture lines play real recordings of Sehaj Path readers (`public/voice/pa/`, CC BY-NC-SA 4.0, non-commercial, credited). After adding verse lines, run `python3 -I scripts/gurbani-audio.py` (needs the Hugging Face token; see the script header) and commit the new clips; a line with no clip falls back to the Hindi device voice. The old machine-voice generator (`scripts/gen-punjabi-voice.py`) is obsolete. Details in ROADMAP.md.
