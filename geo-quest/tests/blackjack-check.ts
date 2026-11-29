// Recomputes blackjack basic strategy from the odds and compares it with every box of src/blackjack.ts.
// Rules: 6 decks, dealer hits soft 17 and peeks for blackjack, double on any two cards, double after split, split
// once (aces get one card each), no surrender. For each box it averages over every two-card hand with that total
// (weighted by how likely it is), with those cards and the dealer's up card taken out of the shoe, and picks the move
// with the best expected result. Run by the audit; `boxes()` is exported for a printout.
import { HARD, SOFT, PAIRS, UPS, type Move } from '../src/blackjack';

type Shoe = number[]; // count of cards by value: index 2..11 (11 = ace)
const fullShoe = (): Shoe => { const s = Array(12).fill(0); for (let v = 2; v <= 9; v++) s[v] = 24; s[10] = 96; s[11] = 24; return s; };
const take = (s: Shoe, ...vs: number[]) => { const t = s.slice(); for (const v of vs) t[v]--; return t; };
const n = (s: Shoe) => s.reduce((a, b) => a + b, 0);
// A total is tracked as (sum with aces as 1, has an ace); an ace counts 11 when that doesn't bust.
const val = (hard: number, ace: boolean) => ace && hard + 10 <= 21 ? { t: hard + 10, soft: true } : { t: hard, soft: false };

/** The dealer's final total distribution (17..21, 22 = bust) from the up card, the hole card not making blackjack. */
export let HIT_SOFT_17 = true;
export const setH17 = (on: boolean) => { HIT_SOFT_17 = on; };
function dealer(shoe: Shoe, up: number): number[] {
  const out = Array(23).fill(0);
  const go = (s: Shoe, hard: number, ace: boolean, p: number, cards: number) => {
    const { t, soft } = val(hard, ace);
    if (t > 21) { out[22] += p; return; }
    if (t > 17 || (t === 17 && (!soft || !HIT_SOFT_17))) { out[t] += p; return; }
    // Hole card (cards === 1): with an ace or ten up the dealer has peeked, so it can't complete a blackjack.
    let tot = n(s);
    const banned = cards === 1 ? (up === 11 ? 10 : up === 10 ? 11 : 0) : 0;
    if (banned) tot -= s[banned];
    for (let v = 2; v <= 11; v++) {
      if (!s[v] || v === banned) continue;
      go(take(s, v), hard + (v === 11 ? 1 : v), ace || v === 11, p * s[v] / tot, cards + 1);
    }
  };
  go(shoe, up === 11 ? 1 : up, up === 11, 1, 1);
  return out;
}
const standEV = (d: number[], t: number) => {
  if (t > 21) return -1;
  if (t < 17) return d[22] - (1 - d[22]); // wins only when the dealer busts
  let ev = d[22];
  for (let x = 17; x <= 21; x++) ev += x < t ? d[x] : x > t ? -d[x] : 0;
  return ev;
};
/** Best EV of a hand you keep hitting or standing on (no more doubling). The shoe is held fixed as you draw. */
function playEV(shoe: Shoe, d: number[], hard: number, ace: boolean, memo: Map<string, number>): number {
  const { t } = val(hard, ace);
  if (t > 21) return -1;
  const k = hard + ':' + ace; if (memo.has(k)) return memo.get(k)!;
  const st = standEV(d, t);
  const h = hitEV(shoe, d, hard, ace, memo);
  const r = Math.max(st, h); memo.set(k, r); return r;
}
function hitEV(shoe: Shoe, d: number[], hard: number, ace: boolean, memo: Map<string, number>): number {
  const tot = n(shoe); let ev = 0;
  for (let v = 2; v <= 11; v++) if (shoe[v]) ev += shoe[v] / tot * playEV(shoe, d, hard + (v === 11 ? 1 : v), ace || v === 11, memo);
  return ev;
}
function doubleEV(shoe: Shoe, d: number[], hard: number, ace: boolean): number {
  const tot = n(shoe); let ev = 0;
  for (let v = 2; v <= 11; v++) if (shoe[v]) { const x = val(hard + (v === 11 ? 1 : v), ace || v === 11); ev += shoe[v] / tot * 2 * standEV(d, x.t); }
  return ev;
}
/** One hand after a split: it starts from card c, takes a card, then is played (doubling allowed, no resplit). */
function splitEV(shoe: Shoe, d: number[], c: number): number {
  const tot = n(shoe); let ev = 0;
  for (let v = 2; v <= 11; v++) {
    if (!shoe[v]) continue;
    const hard = (c === 11 ? 1 : c) + (v === 11 ? 1 : v), ace = c === 11 || v === 11;
    let e: number;
    if (c === 11) e = standEV(d, val(hard, ace).t); // split aces get one card each
    else { const m = new Map<string, number>(); e = Math.max(playEV(shoe, d, hard, ace, m), doubleEV(shoe, d, hard, ace)); }
    ev += shoe[v] / tot * e;
  }
  return 2 * ev;
}
const UPI = (u: number) => UPS.indexOf(u as typeof UPS[number]);
export interface Box { row: string; up: number; chart: Move | 'P' | 'N'; best: string; ev: Record<string, number>; ok: boolean }
/** Every box of the chart, recomputed. */
export function boxes(): Box[] {
  const out: Box[] = [];
  const pairsOf = (wantSoft: boolean, want: number) => {
    const hs: [number, number][] = [];
    for (let a = 2; a <= 11; a++) for (let b = a; b <= 11; b++) {
      const x = val((a === 11 ? 1 : a) + (b === 11 ? 1 : b), a === 11 || b === 11);
      if (x.t === want && x.soft === wantSoft && !(a === 11 && b === 10)) hs.push([a, b]);
    }
    return hs;
  };
  for (const up of UPS) {
    const u = UPI(up);
    const evs = (a: number, b: number) => {
      const shoe = take(fullShoe(), a, b, up), d = dealer(shoe, up), m = new Map<string, number>();
      const hard = (a === 11 ? 1 : a) + (b === 11 ? 1 : b), ace = a === 11 || b === 11;
      const t = val(hard, ace).t;
      return { shoe, d, S: standEV(d, t), H: hitEV(shoe, d, hard, ace, m), D: doubleEV(shoe, d, hard, ace) };
    };
    const weight = (a: number, b: number) => { const s = fullShoe(); return a === b ? s[a] * (s[a] - 1) : 2 * s[a] * s[b]; };
    for (const [kind, table] of [['hard', HARD], ['soft', SOFT]] as const) {
      for (const [k, row] of Object.entries(table)) {
        const tot = Number(k); if (tot === 21) continue;
        // hands that are played from this row: not a pair that the chart splits here
        const hs = pairsOf(kind === 'soft', tot).filter(([a, b]) => !(a === b && PAIRS[a][u]));
        if (!hs.length) continue;
        const sum = { S: 0, H: 0, D: 0 }; let w = 0;
        for (const [a, b] of hs) { const e = evs(a, b), x = weight(a, b); sum.S += x * e.S; sum.H += x * e.H; sum.D += x * e.D; w += x; }
        const ev = { S: sum.S / w, H: sum.H / w, D: sum.D / w };
        const chart = row[u];
        const best = ev.D > Math.max(ev.S, ev.H) ? (ev.S > ev.H ? 'Ds' : 'D') : ev.S >= ev.H ? 'S' : 'H';
        out.push({ row: `${kind} ${tot}`, up, chart, best, ev, ok: best === chart });
      }
    }
    for (let c = 2; c <= 11; c++) {
      const e = evs(c, c), sp = splitEV(e.shoe, e.d, c);
      const play = Math.max(e.S, e.H, e.D), best = sp > play ? 'P' : 'N', chart = PAIRS[c][u] ? 'P' : 'N';
      out.push({ row: `pair ${c}`, up, chart, best, ev: { P: sp, play }, ok: best === chart });
    }
  }
  return out;
}
if (process.argv.includes("--print")) {
  const b = boxes(), bad = b.filter(x => !x.ok);
  console.log(`${b.length} boxes, ${bad.length} disagree`);
  for (const r of ['hard 16', 'hard 12', 'hard 11', 'soft 18', 'soft 19', 'pair 9', 'pair 4']) for (const x of b.filter(y => y.row === r)) console.log(r, x.up, x.chart, JSON.stringify(Object.fromEntries(Object.entries(x.ev).map(([k, v]) => [k, +v.toFixed(3)]))));
  setH17(false); const s17 = boxes().filter(x => !x.ok); console.log('If the dealer stood on soft 17:', s17.map(x => `${x.row} vs ${x.up}: ${x.best}`).join('; '));
  for (const x of bad) console.log(x.row, 'vs', x.up, 'chart', x.chart, 'math', x.best, JSON.stringify(Object.fromEntries(Object.entries(x.ev).map(([k, v]) => [k, +v.toFixed(4)]))));
}
