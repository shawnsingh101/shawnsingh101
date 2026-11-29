// Blackjack basic strategy for the owner's table: 6 decks, the dealer hits soft 17, no surrender, double after
// splitting allowed, the dealer peeks for blackjack. Every "[hand: …]" card takes its answer from here, the chart view
// draws it, and tests/blackjack-check.ts recomputes every box from the odds (the audit fails if one disagrees).
export type Move = 'H' | 'S' | 'D' | 'Ds' | 'P';
/** The dealer's up card: 2..10, 11 = ace. Columns of the chart, in order. */
export const UPS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export const MOVE_NAME: Record<Move, string> = { H: 'Hit', S: 'Stand', D: 'Double', Ds: 'Double', P: 'Split' };
/** What "Double" means when you can't (after three cards): the chart's fallback. */
export const MOVE_ELSE: Partial<Record<Move, string>> = { D: 'hit if you can’t double', Ds: 'stand if you can’t double' };
export const RULES = '6 decks · dealer hits soft 17 · double after split · no surrender';

// One string per row, a letter per dealer card 2..A. D = double (else hit), d = double (else stand).
const ROW = (s: string): Move[] => [...s].map(ch => ch === 'd' ? 'Ds' : ch as Move);
export const HARD: Record<number, Move[]> = {
  4: ROW('HHHHHHHHHH'), 5: ROW('HHHHHHHHHH'), 6: ROW('HHHHHHHHHH'), 7: ROW('HHHHHHHHHH'), 8: ROW('HHHHHHHHHH'),
  9: ROW('HDDDDHHHHH'), 10: ROW('DDDDDDDDHH'), 11: ROW('DDDDDDDDDD'),
  12: ROW('HHSSSHHHHH'), 13: ROW('SSSSSHHHHH'), 14: ROW('SSSSSHHHHH'), 15: ROW('SSSSSHHHHH'), 16: ROW('SSSSSHHHHH'),
  17: ROW('SSSSSSSSSS'), 18: ROW('SSSSSSSSSS'), 19: ROW('SSSSSSSSSS'), 20: ROW('SSSSSSSSSS'), 21: ROW('SSSSSSSSSS'),
};
/** Soft totals: an ace counted as 11 (A,2 = soft 13 … A,9 = soft 20). */
export const SOFT: Record<number, Move[]> = {
  13: ROW('HHHDDHHHHH'), 14: ROW('HHHDDHHHHH'), 15: ROW('HHDDDHHHHH'), 16: ROW('HHDDDHHHHH'),
  17: ROW('HDDDDHHHHH'), 18: ROW('dddddSSHHH'), 19: ROW('SSSSdSSSSS'), 20: ROW('SSSSSSSSSS'), 21: ROW('SSSSSSSSSS'),
};
/** Pairs, by the card's value (10 = any two ten-cards, 11 = two aces). Not split → play the hard or soft total. */
export const PAIRS: Record<number, boolean[]> = Object.fromEntries(Object.entries({
  2: 'PPPPPPNNNN', 3: 'PPPPPPNNNN', 4: 'NNNPPNNNNN', 5: 'NNNNNNNNNN', 6: 'PPPPPNNNNN',
  7: 'PPPPPPNNNN', 8: 'PPPPPPPPPP', 9: 'PPPPPNPPNN', 10: 'NNNNNNNNNN', 11: 'PPPPPPPPPP',
}).map(([k, s]) => [k, [...s].map(ch => ch === 'P')]));
/** Where a table where the dealer stands on soft 17 plays differently (shown as a note on those cards). */
export const S17_DIFF: { hand: string; up: number; move: Move }[] = [
  { hand: 'hard 11', up: 11, move: 'H' }, { hand: 'soft 18', up: 2, move: 'S' }, { hand: 'soft 19', up: 6, move: 'S' },
];

/** A card as written in a deck: "10S", "AH", "KD", "7C". Its blackjack value (ace 11, faces 10). */
export const CARD_RE = /^(A|K|Q|J|10|[2-9])([SHDC])$/i;
export function cardValue(c: string): number {
  const r = CARD_RE.exec(c)![1].toUpperCase();
  return r === 'A' ? 11 : 'KQJ'.includes(r) ? 10 : Number(r);
}
export const upLabel = (u: number) => u === 11 ? 'A' : String(u);
export interface Hand { cards: string[]; up: string }
/** "10S 6H | 10C" → your cards, then the dealer's up card. */
export function parseHand(s: string): Hand | null {
  const [mine, up] = s.split('|').map(x => x.trim());
  const cards = (mine ?? '').split(/\s+/).filter(Boolean);
  if (cards.length < 2 || !up || ![...cards, up].every(c => CARD_RE.test(c))) return null;
  return { cards: cards.map(c => c.toUpperCase()), up: up.toUpperCase() };
}
/** Total and whether it's soft (an ace still counted as 11). */
export function total(vals: number[]): { total: number; soft: boolean } {
  let t = vals.reduce((a, b) => a + b, 0), aces = vals.filter(v => v === 11).length;
  while (t > 21 && aces) { t -= 10; aces--; }
  return { total: t, soft: aces > 0 };
}
export type Row = { kind: 'hard' | 'soft' | 'pair'; key: number };
/** The chart row a hand is played from (a pair is its pair row only when splitting is the move). */
export function rowOf(h: Hand): Row {
  const v = h.cards.map(cardValue), u = UPS.indexOf(cardValue(h.up) as typeof UPS[number]);
  if (v.length === 2 && v[0] === v[1] && PAIRS[v[0]][u]) return { kind: 'pair', key: v[0] };
  const t = total(v);
  return { kind: t.soft ? 'soft' : 'hard', key: t.total };
}
/** The right move, or null for a hand the chart doesn't cover (bust, or a two-card 21: blackjack). */
export function moveFor(h: Hand): Move | null {
  const v = h.cards.map(cardValue), u = UPS.indexOf(cardValue(h.up) as typeof UPS[number]);
  const r = rowOf(h);
  if (r.kind === 'pair') return 'P';
  if (r.key > 21 || (v.length === 2 && r.key === 21)) return null;
  const m = (r.kind === 'soft' ? SOFT : HARD)[r.key]?.[u] ?? null;
  // Doubling is only on the first two cards: after that the chart's fallback is the move.
  if (m && v.length > 2 && m === 'D') return 'H';
  if (m && v.length > 2 && m === 'Ds') return 'S';
  return m;
}
export const rowName = (r: Row) => r.kind === 'pair' ? `a pair of ${r.key === 11 ? 'aces' : r.key === 10 ? 'tens' : r.key + 's'}` : `${r.kind} ${r.key}`;
/** The answer a hand card shows: "Double" plus what to do if you can't, for a two-card hand. */
export function answerFor(h: Hand): string {
  const m = moveFor(h); if (!m) return '';
  return MOVE_NAME[m] + (h.cards.length === 2 && MOVE_ELSE[m] ? ` (${MOVE_ELSE[m]})` : '');
}
/** Commons playing cards (Cburnett, CC BY-SA 3.0), hot-linked: "Playing card spade 10.svg". */
const SUIT: Record<string, string> = { S: 'spade', H: 'heart', D: 'diamond', C: 'club' };
export const cardFile = (c: string) => { const m = CARD_RE.exec(c)!; return `Playing card ${SUIT[m[2].toUpperCase()]} ${m[1].toUpperCase()}.svg`; };
