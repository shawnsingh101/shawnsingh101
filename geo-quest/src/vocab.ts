// The vocabulary words in the language decks, one entry per word however many cards it has.
// A word is a card that asks “In Hindi, X means …”, together with any other card for the same X.
import { DECKS } from './notes';

export interface Word { word: string; meaning: string; roman: string; ids: string[]; examples: [string, string][]; section: string }

export function vocabulary(language: string): Word[] {
  const decks = DECKS.filter(d => d.subject === 'Languages' && d.path[0] === language);
  const words = new Map<string, Word>();
  for (const d of decks) for (const { card } of d.cards) {
    const word = card.native[0]?.name;
    if (!word || !card.pre.startsWith(`In ${language},`) || words.has(word)) continue;
    const examples = [...(card.note ?? '').matchAll(/Example:\s*(.*?)\s*\([^)]*\)\s*“(.*?)”(?=\s*Example:|\s*$)/g)].map(m => [m[1], m[2]] as [string, string]);
    words.set(word, { word, meaning: card.answer, roman: card.native[0].roman ?? '', ids: [], examples, section: d.path[1] ?? d.title });
  }
  for (const d of decks) for (const { id, card } of d.cards) words.get(card.native[0]?.name ?? '')?.ids.push(`${id}:note`); // the id progress is saved under
  return [...words.values()];
}
