// Blackjack: a hand drawn as real cards (the "[hand: …]" card), the basic-strategy chart, and "Deal me a hand", a drill
// over every box of the chart that brings back the ones you miss. All three read src/blackjack.ts, so they always agree.
import { useMemo, useState } from 'react';
import { commonsUrl } from '../data';
import { HARD, SOFT, PAIRS, UPS, RULES, MOVE_NAME, S17_DIFF, cardFile, cardValue, moveFor, parseHand, rowOf, rowName, upLabel, type Hand, type Move, type Row } from '../blackjack';

const BACK = 'Card back 01.svg';
const CREDIT = 'Card pictures: Cburnett (CC BY-SA 3.0) and the card back (LGPL), Wikimedia Commons';

function PlayingCard({ c, back }: { c?: string; back?: boolean }) {
  const file = back ? BACK : cardFile(c!);
  return <img className="pcard" src={commonsUrl(file, 200)} alt={back ? 'face-down card' : c} draggable={false} />;
}

/** The table: the dealer's up card beside a face-down card, and your cards under it. */
export function HandView({ hand, revealed }: { hand: string; revealed: boolean }) {
  const h = parseHand(hand);
  if (!h) return null;
  return (
    <div className="bj-table" onClick={e => revealed && e.stopPropagation()}>
      <div className="bj-side"><span>Dealer</span><div className="bj-cards"><PlayingCard c={h.up} /><PlayingCard back /></div></div>
      <div className="bj-side"><span>You</span><div className="bj-cards">{h.cards.map((c, i) => <PlayingCard key={i} c={c} />)}</div></div>
      {revealed && <WhyRow h={h} />}
    </div>
  );
}

const cls = (m: Move | 'P') => 'bj-m ' + (m === 'Ds' ? 'ds' : m.toLowerCase());
const label = (m: Move | 'P') => m === 'Ds' ? 'Ds' : m === 'P' ? 'P' : m;

/** The hand's row of the chart, its box marked: the answer in the context it's remembered in. */
function WhyRow({ h }: { h: Hand }) {
  const u = UPS.indexOf(cardValue(h.up) as typeof UPS[number]), v = h.cards.map(cardValue);
  const pair = v.length === 2 && v[0] === v[1];
  // A pair is remembered on its pair row: split where the chart splits, else played as its total (5,5 is a hard 10).
  const r: Row = pair ? { kind: 'pair', key: v[0] } : rowOf(h);
  if (r.key > 21) return null;
  const asTotal = (i: number) => moveFor({ cards: h.cards, up: upLabel(UPS[i]) + 'S' })!;
  const moves: (Move | 'P')[] = pair ? PAIRS[r.key].map((p, i) => p ? 'P' : asTotal(i)) : UPS.map((_, i) => asTotal(i));
  return (
    <div className="bj-why">
      <span className="muted small">Your row: <b>{rowName(r)}</b>{h.cards.length > 2 ? ' (three or more cards: no doubling)' : ''}</span>
      <div className="bj-strip">
        {UPS.map((up, i) => <span key={up} className={cls(moves[i]) + (i === u ? ' here' : '')}><small>{upLabel(up)}</small>{label(moves[i])}</span>)}
      </div>
    </div>
  );
}

// ---- The chart ----
function ChartTable({ title, rows }: { title: string; rows: { name: string; moves: (Move | 'P')[] }[] }) {
  return (
    <table className="bj-chart">
      <thead><tr><th>{title}</th>{UPS.map(u => <th key={u}>{upLabel(u)}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.name}><th>{r.name}</th>{r.moves.map((m, i) => <td key={i} className={cls(m)}>{label(m)}</td>)}</tr>)}</tbody>
    </table>
  );
}
export function StrategyChart() {
  const hard = [{ name: '8 or less', moves: HARD[8] }, ...[9, 10, 11, 12, 13, 14, 15, 16].map(t => ({ name: String(t), moves: HARD[t] })), { name: '17+', moves: HARD[17] }];
  const soft = [13, 14, 15, 16, 17, 18, 19, 20].map(t => ({ name: `A,${t - 11}`, moves: SOFT[t] }));
  const pairs = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2].map(v => ({ name: v === 11 ? 'A,A' : v === 10 ? '10,10' : `${v},${v}`,
    // Not split: the pair is played as its total, read from the same chart (9,9 against a 7 is a hard 18: stand).
    moves: UPS.map(u => moveFor({ cards: [upLabel(v) + 'S', upLabel(v) + 'H'], up: upLabel(u) + 'C' })!) as (Move | 'P')[] }));
  return (
    <div className="bj-charts">
      <p className="muted small">Across the top: the dealer’s up card. Down the side: your hand. {RULES}.</p>
      <ChartTable title="Hard" rows={hard} />
      <ChartTable title="Soft" rows={soft} />
      <ChartTable title="Pairs" rows={pairs} />
      <p className="bj-legend small">
        <span className="bj-m h">H</span> Hit <span className="bj-m s">S</span> Stand <span className="bj-m d">D</span> Double (else hit)
        <span className="bj-m ds">Ds</span> Double (else stand) <span className="bj-m p">P</span> Split
      </p>
      <p className="muted small">If your table’s dealer <b>stands</b> on soft 17, three boxes change: {S17_DIFF.map(d => `${d.hand} vs ${upLabel(d.up)}: ${MOVE_NAME[d.move].toLowerCase()}`).join('; ')}.
        Every box is checked against the odds by the app’s own test.</p>
    </div>
  );
}

// ---- Deal me a hand ----
type Box = { kind: Row['kind']; key: number; up: number };
const ALL: Box[] = UPS.flatMap(up => [
  ...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(key => ({ kind: 'hard' as const, key, up })),
  ...[13, 14, 15, 16, 17, 18, 19, 20].map(key => ({ kind: 'soft' as const, key, up })),
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(key => ({ kind: 'pair' as const, key, up })),
]);
const boxKey = (b: Box) => `${b.kind}${b.key}v${b.up}`;
const rnd = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const card = (v: number) => (v === 11 ? 'A' : v === 10 ? rnd(['10', 'J', 'Q', 'K']) : String(v)) + rnd(['S', 'H', 'D', 'C']);
/** Real cards for a box: a hard total from two different values, a soft total as an ace and a card, a pair as a pair. */
function dealFor(b: Box): Hand {
  let vals: number[];
  if (b.kind === 'pair') vals = [b.key, b.key];
  else if (b.kind === 'soft') vals = [11, b.key - 11];
  else {
    const ways: number[][] = [];
    for (let a = 2; a <= 10; a++) { const c = b.key - a; if (c >= a && c <= 10 && (c !== a || b.key === 20)) ways.push([a, c]); }
    vals = rnd(ways);
    if (Math.random() < .5) vals.reverse();
  }
  return { cards: vals.map(card), up: card(b.up) };
}
const KEY = 'gq-blackjack-drill';
type Stats = { right: number; seen: number; streak: number; best: number; missed: string[] };
const loadStats = (): Stats => { try { return { right: 0, seen: 0, streak: 0, best: 0, missed: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { right: 0, seen: 0, streak: 0, best: 0, missed: [] }; } };
const saveStats = (s: Stats) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: keep it for this visit only */ } };
/** The next box: a missed one about a third of the time, otherwise any box of the chart. */
function nextBox(missed: string[]): Box {
  if (missed.length && Math.random() < .35) { const k = rnd(missed), b = ALL.find(x => boxKey(x) === k); if (b) return b; }
  return rnd(ALL);
}
const CHOICES: { m: string; label: string }[] = [{ m: 'Hit', label: 'Hit' }, { m: 'Stand', label: 'Stand' }, { m: 'Double', label: 'Double' }, { m: 'Split', label: 'Split' }];

function Drill() {
  const [stats, setStats] = useState(loadStats);
  const [box, setBox] = useState(() => nextBox(stats.missed));
  const hand = useMemo(() => dealFor(box), [box]);
  const [picked, setPicked] = useState<string | null>(null);
  const right = MOVE_NAME[moveFor(hand)!];
  const canSplit = hand.cards.length === 2 && cardValue(hand.cards[0]) === cardValue(hand.cards[1]);
  const choose = (m: string) => {
    if (picked) return;
    setPicked(m);
    const ok = m === right, k = boxKey(box);
    const s: Stats = { ...stats, seen: stats.seen + 1, right: stats.right + (ok ? 1 : 0), streak: ok ? stats.streak + 1 : 0,
      best: Math.max(stats.best, ok ? stats.streak + 1 : 0),
      missed: ok ? stats.missed.filter(x => x !== k) : [...new Set([...stats.missed, k])] };
    setStats(s); saveStats(s);
  };
  const next = () => { setPicked(null); setBox(nextBox(stats.missed)); };
  const text = `${hand.cards.join(' ')} | ${hand.up}`;
  return (
    <div className="bj-drill">
      <HandView key={text} hand={text} revealed={!!picked} />
      <div className="bj-choices">
        {CHOICES.map(c => <button key={c.m} className={'btn' + (picked && c.m === right ? ' right' : picked === c.m ? ' wrong' : '')}
          disabled={(c.m === 'Split' && !canSplit) || (!!picked && c.m !== right && c.m !== picked)} onClick={() => choose(c.m)}>{c.label}</button>)}
      </div>
      {picked && <p className={'bj-verdict ' + (picked === right ? 'ok' : 'no')}>
        <span>{picked === right ? 'Right: ' : 'The chart says '}<b>{right}</b>{right === 'Double' ? ` (${moveFor(hand) === 'Ds' ? 'stand' : 'hit'} if doubling isn’t allowed)` : ''}.</span>
        <button className="btn primary small" onClick={next}>Next hand</button>
      </p>}
      <p className="muted small">{stats.seen ? `${stats.right} of ${stats.seen} right · streak ${stats.streak} (best ${stats.best})` : 'Tap your move.'}
        {stats.missed.length ? ` · ${stats.missed.length} box${stats.missed.length === 1 ? '' : 'es'} to practice again` : ''}</p>
    </div>
  );
}

/** Shown at the top of Games: the drill and the chart. */
export function BlackjackPanel() {
  const [tab, setTab] = useState<'deal' | 'chart'>('deal');
  return (
    <section className="geotime bj-panel">
      <header className="geotime-head">
        <div>
          <h2>Blackjack basic strategy</h2>
          <p className="muted small">{RULES}</p>
        </div>
        <div className="segmented small" role="group" aria-label="View">
          <button className={tab === 'deal' ? 'on' : ''} onClick={() => setTab('deal')}>Deal me a hand</button>
          <button className={tab === 'chart' ? 'on' : ''} onClick={() => setTab('chart')}>The chart</button>
        </div>
      </header>
      {tab === 'deal' ? <Drill /> : <StrategyChart />}
      <p className="muted bj-credit">{CREDIT}</p>
    </section>
  );
}
