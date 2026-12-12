# Languages

Home: `decks/Languages/<Language>/`, numbered folders for the order (alphabet, then vocabulary tiers). Russian is the first.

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
- **Music**: Settings → Music, then "Russian tune in Russian lessons" (default on): while the card on screen is in
  Languages › Russian, the music is Korobeiniki (public domain, synthesized in `src/sound.ts`), otherwise the usual calm music.
- **Speaks on flip**: in Languages decks the first `native:` word is said when the card flips (Settings `speakLang`, default on; device voice only, silent without one; Autoplay's own reading takes over there).
