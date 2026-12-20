// A deck's round photo in the skill tree when nobody chose one: `photo: File name.jpg` in the deck's front matter, else the
// best-looking object among the deck's own card pictures. Artifacts (a mask, a statue, a coin, a vessel) read well in a small
// circle, so names that sound like objects score higher; maps, flags, diagrams and portraits of people are left out.
import type { Deck } from './notes';

const BAD = /\b(rubens|liberty|sightseeing|panoramio|aquarium|viscount|prince|princess|president|emperor|king|queen|duke|lord|general|marshal|saint|signing|portrait|monument and|map|maps|flag|flags|diagram|chart|logo|coat of arms|signature|locator|graph|timeline|screenshot|stamp|banknote|seal of|plan of|distribution|route|svg)\b|\.(svg|gif|webm|ogv|ogg|tiff?|pdf)$/i;
const GOOD = /\b(statue|statuette|figurine|bust|mask|relief|stele|stela|vase|vessel|amphora|krater|pottery|jug|bowl|goblet|tablet|cylinder|coin|coins|sword|dagger|helmet|armor|armour|shield|crown|diadem|necklace|jewel|jewellery|jewelry|sphinx|colossal|axe|handaxe|spear|harpoon|needle|flute|lyre|harp|mosaic|fresco|mural|manuscript|codex|scroll|papyrus|inscription|obelisk|ziggurat|sarcophagus|mummy|chariot|venus|löwenmensch|lion-man|sculpture|artifact|artefact|terracotta|clay)\b/i;

export function photoOf(d: Deck): string | undefined {
  if (d.photo) return d.photo;
  let best: string | undefined, top = 0;
  for (const { card } of d.cards) {
    const f = card.picture && 'file' in card.picture ? (card.picture as { file?: string }).file : undefined;
    if (!f || BAD.test(f)) continue;
    const base = f.replace(/\.[a-z]+$/i, ''), s = (GOOD.test(base) ? 2 : 0) + (/\.jpe?g$/i.test(f) ? 1 : 0);
    if (s > top && s >= 3) { top = s; best = f; }
  }
  return best;
}
