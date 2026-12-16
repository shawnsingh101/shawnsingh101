import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CHART_HELP, HELP } from '../dashboardHelp';
import { dataUrl } from '../data';
import { Icon } from '../components/Icons';
import { BarChart, LineChart, RangeToggle, RANGES, SeriesToggles, StackedBarChart, type Pt, type Range } from '../components/Charts';

// A view-only page of numbers worth knowing, refreshed nightly by scripts/sync-dashboard.mjs.
type Ch = { d1: number | null; m1: number | null; m3: number | null; ytd: number | null; y1: number | null; y5: number | null };
type Wb = { value: number; year: string; name?: string } | null;
interface Row { id: string; name: string; unit?: string; missing?: boolean; value?: number | null; prev?: number | null; asOf?: string; yoy?: number | null; hist?: Pt[];
  d1?: number | null; m1?: number | null; m3?: number | null; ytd?: number | null; y1?: number | null; y5?: number | null;
  yearAgo?: number | null; since?: string | null; from?: number | null; avg4?: number; annual?: boolean; growth?: number | null; share?: number | null; year?: string;
  iso3?: string; gdp?: Wb; gdpPerCapita?: Wb; population?: Wb; unemployment?: Wb; externalDebt?: Wb; debtToGdp?: number | null;
  totalDebt?: { quarter: string; government: number; households: number; companies: number; governmentPct: number; householdsPct: number; companiesPct: number } | null }
interface Partner { name: string; value: number; share: number | null }
interface Part { name: string; value: number; share: number | null; sector?: string; code?: string }
type Sides = { exports: Part[]; imports: Part[] };
interface TradeCountry { iso3: string; name: string; year?: number; missing?: boolean; note?: string; totals?: { exports: number; imports: number; balance: number; gdp: number | null };
  products?: Sides; sectors?: Sides; partners?: Sides; trend?: { year: number; exports: number; imports: number }[]; oilFrom?: Partner[]; oilTo?: Partner[] }
interface Section { id: string; title: string; mode?: 'pct' | 'pp'; kind?: 'level' | 'yoy' | 'monthly' | 'table' | 'pending' | 'policy' | 'petroleum' | 'trade' | 'population' | 'unemployment' | 'companies'; source: string; note?: string; rows?: Row[];
  world?: { population: Wb; gdp: Wb; usFederal?: { date: string; total: number; public: number; intragov: number; yearAgo: number; yearAgoDate: string } | null } & { value?: number; year?: string; growth?: number | null }; weekly?: Row[]; imports?: { period: string; total: number | null; countries: Partner[] }; exports?: { period: string; total: number | null; countries: Partner[] }; countries?: TradeCountry[] }
interface Price { symbol: string; currency: string; last: number; hist: Pt[]; intraday: Pt[] }
interface Company { name: string; country: string | null; values: Record<string, number>; ranks: Record<string, number> }
interface Dash { updated: string; sections: (Section & { quarters?: string[]; latest?: string; asOf?: string | null; companies?: Company[]; prices?: Record<string, Price> })[] }

const COLS: [keyof Ch, string][] = [['d1', '1D'], ['m1', '1M'], ['m3', '3M'], ['ytd', 'YTD'], ['y1', '1Y'], ['y5', '5Y']];
const num = (v: number, d = 2) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const month = (iso?: string | null) => (iso ? new Date(iso.length === 7 ? iso + '-15' : iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
const day = (iso?: string | null) => (iso ? new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '');
const big = (v: number) => (v >= 1e12 ? `$${num(v / 1e12, 2)} tn` : `$${num(v / 1e9, 0)} bn`);
const people = (v: number) => (v >= 1e9 ? `${num(v / 1e9, 2)} bn` : `${num(v / 1e6, 0)} m`);
const kbd = (v: number) => `${num(v, 0)}k b/d`;
/** A level in its own unit: %, $ billions (trillions past 1,000), thousands, or a plain index. */
const lvl = (v: number, unit?: string) => (unit === '%' ? `${num(v, 2)}%` : unit === '$bn' ? (Math.abs(v) >= 1000 ? `$${num(v / 1000, 2)} tn` : `$${num(v, 0)} bn`) : unit === 'k' ? `${num(v, 0)}k` : num(v, Math.abs(v) < 10 ? 2 : 1));

// Which series are switched on at first (the rest are one tap away). Colours follow the series' place in its list.
const DEFAULT_ON: Record<string, string[]> = {
  markets: ['SP500'], fx: ['DTWEXBGS'], worldstocks: ['N225'], commodities: ['GOLD'], treasury: ['DGS2', 'DGS10', 'DGS30'], rates: ['DFF', 'ECBDFR', 'MORTGAGE30US'],
  cbpol: ['US', 'XM', 'GB', 'JP', 'CN', 'IN'], intlInflation: ['USA', 'CHN', 'DEU', 'JPN', 'GBR', 'IND'], producer: ['PPIFIS', 'CPIAUCSL'],
};
const DEFAULT_RANGE: Record<string, Range> = { intlInflation: '5Y', intlJobs: '5Y', markets: '1Y', oil: '1Y', treasury: '1Y', rates: '5Y', cbpol: '5Y', inflation: '5Y', jobs: '5Y', petroleum: '1Y', producer: '5Y', housing: '5Y', growth: '5Y', credit: '5Y', stress: '5Y', liquidity: '5Y', fx: '1Y', worldstocks: '1Y', commodities: '1Y' };

function Change({ v, mode, k }: { v: number | null | undefined; mode: 'pct' | 'pp'; k: string }) {
  if (v == null) return <td className={'ch none c-' + k}>–</td>;
  const cls = v > 0 ? 'up' : v < 0 ? 'down' : 'flat';
  return <td className={'ch ' + cls + ' c-' + k}>{v > 0 ? '+' : v < 0 ? '−' : ''}{num(Math.abs(v), 2)}{mode === 'pct' ? '%' : ''}</td>;
}

/** A line chart over a section's rows, with series and range toggles. */
function SeriesChart({ s, rows, unit = '', indexed, step, refLine, ranges, decimals }: { s: Section; rows: Row[]; unit?: string; indexed?: boolean; step?: boolean; refLine?: { value: number; label: string }; ranges?: Range[]; decimals?: number }) {
  const withHist = rows.filter(r => r.hist?.length);
  const [on, setOn] = useState<Set<string>>(() => { const d = DEFAULT_ON[s.id]?.filter(id => withHist.some(r => r.id === id)); return new Set(d?.length ? d : withHist.map(r => r.id)); });
  const [range, setRange] = useState<Range>(DEFAULT_RANGE[s.id] ?? '1Y');
  const [pct, setPct] = useState(false); // numbers first; "% change" rebases every line to 0 at the start of the range
  const [zero, setZero] = useState(false);
  if (!withHist.length) return null;
  const colorOf = (id: string) => (withHist.findIndex(r => r.id === id) % 8) + 1;
  const series = withHist.map(r => ({ id: r.id, name: r.name, points: r.hist! }));
  return <>
    <div className="chart-controls">
      {series.length > 1 ? <SeriesToggles series={series} on={on} setOn={setOn} colorOf={colorOf} /> : <span />}
      <RangeToggle range={range} setRange={setRange} ranges={ranges} />
    </div>
    <div className="chart-controls">
      {indexed ? <div className="segmented small"><button className={!pct ? 'on' : ''} onClick={() => setPct(false)}>Value</button><button className={pct ? 'on' : ''} onClick={() => setPct(true)}>% change</button></div> : <span />}
      {!(indexed && pct) && <button className={'chart-chip' + (zero ? ' on' : '')} aria-pressed={zero} onClick={() => setZero(!zero)} title="Start the vertical axis at zero">Start at 0</button>}
    </div>
    <LineChart series={series.filter(x => on.has(x.id))} colorOf={colorOf} range={range} unit={unit} indexed={indexed && pct} zero={zero} step={step} refLine={refLine} decimals={decimals} />
    {indexed && pct && <p className="muted tiny">Change since the start of the range, so lines of very different size share one scale.</p>}
    {indexed && !pct && series.filter(x => on.has(x.id)).length > 1 && <p className="muted tiny">Lines of very different size squash each other in Value view; switch to % change to compare them.</p>}
  </>;
}

function ChangeTable({ s }: { s: Section }) {
  return <div className="table-scroll"><table>
    <thead><tr><th></th><th>Last</th>{COLS.map(([k, l]) => <th key={l} className={'c-' + k}>{l}</th>)}</tr></thead>
    <tbody>{s.rows!.map(r => r.missing ? <tr key={r.id}><td>{r.name}</td><td colSpan={7} className="muted">not available today</td></tr> : (
      <tr key={r.id}>
        <td>{r.name}<small className="muted asof">{r.unit && r.unit !== '%' ? `${r.unit} · ` : ''}{day(r.asOf).replace(/, \d{4}$/, '')}</small></td>
        <td className="big">{num(r.value!, 2)}{r.unit === '%' ? '%' : ''}</td>
        {COLS.map(([k]) => <Change key={k} k={k} v={r[k]} mode={s.mode ?? 'pct'} />)}
      </tr>))}</tbody>
  </table></div>;
}

const WORLD_METRICS: { id: string; name: string; get: (r: Row) => number | null | undefined; fmt: (v: number) => string }[] = [
  { id: 'gdp', name: 'GDP', get: r => r.gdp?.value, fmt: big },
  { id: 'pc', name: 'GDP per person', get: r => r.gdpPerCapita?.value, fmt: v => `$${num(v, 0)}` },
  { id: 'pop', name: 'Population', get: r => r.population?.value, fmt: people },
  { id: 'un', name: 'Unemployment', get: r => r.unemployment?.value, fmt: v => `${num(v, 1)}%` },
  { id: 'total', name: 'Debt', get: r => (r.totalDebt ? r.totalDebt.government + r.totalDebt.households + r.totalDebt.companies : null), fmt: big },
  { id: 'totalgdp', name: 'Debt % GDP', get: r => (r.totalDebt ? r.totalDebt.governmentPct + r.totalDebt.householdsPct + r.totalDebt.companiesPct : null), fmt: v => `${num(v, 0)}%` },
  { id: 'debt', name: 'External debt', get: r => r.externalDebt?.value, fmt: big },
  { id: 'debtgdp', name: 'Ext. debt % GDP', get: r => r.debtToGdp, fmt: v => `${num(v, 0)}%` },
];

const DEBT_PARTS = [{ key: 'government', name: 'Government', color: 1 }, { key: 'households', name: 'Households', color: 2 }, { key: 'companies', name: 'Companies', color: 3 }] as const;

function WorldCard({ s }: { s: Section }) {
  const [metric, setMetric] = useState('gdp');
  // Which parts of total debt to add up. Government alone is closest to the headline "national debt".
  const [debtOn, setDebtOn] = useState<Set<string>>(new Set(['government']));
  const fed = s.world?.usFederal;
  const m = WORLD_METRICS.find(x => x.id === metric)!;
  const items = s.rows!.map(r => ({ label: r.name, value: m.get(r) ?? 0, ok: m.get(r) != null })).filter(x => x.ok).sort((a, b) => b.value - a.value);
  return <>
    {s.world?.population && <p className="small">World population <b>{people(s.world.population.value)}</b> ({s.world.population.year}){s.world.gdp ? <> · world GDP <b>{big(s.world.gdp.value)}</b></> : null}</p>}
    <div className="segmented small wrap">{WORLD_METRICS.map(x => <button key={x.id} className={metric === x.id ? 'on' : ''} onClick={() => setMetric(x.id)}>{x.name}</button>)}</div>
    {metric === 'total' || metric === 'totalgdp' ? (() => {
      const parts = DEBT_PARTS.filter(p => debtOn.has(p.key));
      return <>
        <div className="chart-toggles" role="group" aria-label="Debt of">
          {DEBT_PARTS.map(p => (
            <button key={p.key} className={'chart-chip' + (debtOn.has(p.key) ? ' on' : '')} aria-pressed={debtOn.has(p.key)}
              onClick={() => { const n = new Set(debtOn); if (n.has(p.key)) { if (n.size > 1) n.delete(p.key); } else n.add(p.key); setDebtOn(n); }}>
              <i style={{ background: `var(--series-${p.color})` }} />{p.name}
            </button>
          ))}
        </div>
        <StackedBarChart format={m.fmt} legend={false} parts={parts}
          items={s.rows!.filter(r => r.totalDebt).map(r => { const d = r.totalDebt!; return { label: r.name, values: parts.map(p => metric === 'total' ? d[p.key] : d[`${p.key}Pct` as 'governmentPct']) }; })
            .sort((a, b) => b.values.reduce((x, y) => x + y, 0) - a.values.reduce((x, y) => x + y, 0))} />
        {fed && metric === 'total' && <p className="small fed-debt">
          <b>US federal debt</b> (Treasury, {day(fed.date)}): <b>{big(fed.total)}</b> = {big(fed.public)} held by the public + {big(fed.intragov)} owed to its own trust funds (Social Security and others)
          {fed.yearAgo ? <span className="muted"> · {fed.total >= fed.yearAgo ? '+' : '−'}{big(Math.abs(fed.total - fed.yearAgo))} in a year</span> : null}.
          <span className="muted"> The Government bar counts federal, state and local debt but not what the government owes itself, so it's lower than the headline number.</span>
        </p>}
      </>;
    })()
      : <BarChart items={items} format={m.fmt} />}
    {(metric === 'total' || metric === 'totalgdp') && <p className="muted tiny">Tap the chips to add or remove a part. Together: what the government, households and non-financial companies owe, to anyone at home or abroad (BIS total credit, {s.rows!.find(r => r.totalDebt)?.totalDebt?.quarter}). Banks' own debts aren't included.</p>}
    {(metric === 'debt' || metric === 'debtgdp') && <p className="muted tiny">External debt = what everyone in the country (government, banks, companies, households) owes to lenders abroad. It overlaps with total debt rather than adding to it, and includes banks.</p>}
    <details className="table-view"><summary>Table</summary><div className="table-scroll"><table>
      <thead><tr><th>Country</th><th>GDP</th><th>GDP per person</th><th>Population</th><th>Unemployment</th><th>Total debt</th><th>% of GDP</th><th>Gross external debt</th><th>% of GDP</th></tr></thead>
      <tbody>{s.rows!.map((r, i) => <tr key={r.iso3}>
        <td><span className="rank">{i + 1}</span>{r.name}</td>
        <td>{r.gdp ? big(r.gdp.value) : '–'}</td><td>{r.gdpPerCapita ? `$${num(r.gdpPerCapita.value, 0)}` : '–'}</td>
        <td>{r.population ? people(r.population.value) : '–'}</td><td>{r.unemployment ? `${num(r.unemployment.value, 1)}%` : '–'}</td>
        <td>{r.totalDebt ? big(r.totalDebt.government + r.totalDebt.households + r.totalDebt.companies) : '–'}</td><td>{r.totalDebt ? `${num(r.totalDebt.governmentPct + r.totalDebt.householdsPct + r.totalDebt.companiesPct, 0)}%` : '–'}</td>
        <td>{r.externalDebt ? <>{big(r.externalDebt.value)} <small className="muted">{r.externalDebt.year}</small></> : '–'}</td><td>{r.debtToGdp != null ? `${r.debtToGdp}%` : '–'}</td>
      </tr>)}</tbody>
    </table></div></details>
    <p className="muted tiny">GDP in current US dollars, {s.rows![0]?.gdp?.year}. External debt: all sectors, latest quarter, compared with annual GDP.</p>
  </>;
}

/** Rows in different units (%, $ billions, index): one chart for the row you tap, a table of all of them. */
function LevelCard({ s }: { s: Section }) {
  const rows = s.rows!.filter(r => !r.missing);
  const [sel, setSel] = useState(rows.find(r => r.hist?.length)?.id ?? '');
  const cur = rows.find(r => r.id === sel);
  return <>
    {cur?.hist?.length ? <SeriesChart key={cur.id} s={s} rows={[cur]} unit={cur.unit === '%' ? '%' : ''} ranges={['1Y', '5Y']} decimals={cur.unit === '%' ? 2 : 0} /> : null}
    <div className="table-scroll"><table>
      <thead><tr><th>Tap a row to chart it</th><th>Latest</th><th>Before</th><th>Year ago</th><th></th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.id} className={'lvl-row' + (r.id === sel ? ' on' : '')} onClick={() => r.hist?.length && setSel(r.id)} style={{ cursor: 'pointer', fontWeight: r.id === sel ? 600 : undefined }}>
        <td>{r.name}</td><td className="big">{lvl(r.value!, r.unit)}</td><td className="muted">{r.prev != null ? lvl(r.prev, r.unit) : '–'}</td><td className="muted">{r.yearAgo != null ? lvl(r.yearAgo, r.unit) : '–'}</td><td className="muted tiny">{day(r.asOf).replace(/, \d{4}$/, '')}</td></tr>)}</tbody>
    </table></div>
    {s.rows!.some(r => r.missing) && <p className="muted tiny">Not available today: {s.rows!.filter(r => r.missing).map(r => r.name).join(', ')}.</p>}
  </>;
}

function PetroleumCard({ s }: { s: Section }) {
  const [side, setSide] = useState<'imports' | 'exports'>('imports');
  const p = side === 'imports' ? s.imports : s.exports;
  return <>
    <SeriesChart s={s} rows={s.weekly ?? []} decimals={0} ranges={['3M', '1Y', '5Y']} />
    <table><tbody>{(s.weekly ?? []).map(r => r.missing ? null : <tr key={r.id}><td>{r.name}<small className="muted asof">week to {day(r.asOf)}</small></td><td className="big">{kbd(r.value!)}</td><td className="muted">4-week avg {kbd(r.avg4!)}</td><td className="muted">{r.y1 != null ? `${r.y1 > 0 ? '+' : '−'}${num(Math.abs(r.y1), 0)}k vs a year ago` : ''}</td></tr>)}</tbody></table>
    <div className="chart-controls" style={{ marginTop: '.8rem' }}>
      <b className="small">{side === 'imports' ? 'Top 5 sources of US imports' : 'Top 5 destinations of US exports'} · {month(p?.period)}</b>
      <div className="segmented small"><button className={side === 'imports' ? 'on' : ''} onClick={() => setSide('imports')}>Imports from</button><button className={side === 'exports' ? 'on' : ''} onClick={() => setSide('exports')}>Exports to</button></div>
    </div>
    {p && <BarChart items={p.countries.map(c => ({ label: c.name, value: c.value, note: c.share != null ? `${c.share}%` : undefined }))} format={kbd} color={side === 'imports' ? 1 : 2} />}
    {p?.total != null && <p className="muted tiny">Total {side} {kbd(p.total)} that month (crude oil and petroleum products).</p>}
  </>;
}

function CompaniesCard({ s }: { s: Section & { quarters?: string[]; latest?: string; asOf?: string | null; prices?: Record<string, Price> } }) {
  const [view, setView] = useState<'price' | 'value'>(s.prices && Object.keys(s.prices).length ? 'price' : 'value');
  return <>
    <div className="segmented small"><button className={view === 'price' ? 'on' : ''} onClick={() => setView('price')}>Share price</button><button className={view === 'value' ? 'on' : ''} onClick={() => setView('value')}>Market value</button></div>
    {view === 'price' ? <CompanyPrices s={s} /> : <CompanyValues s={s} />}
  </>;
}

/** Share price lines, % change over the range; opens on the last trading day so a dip shows. */
function CompanyPrices({ s }: { s: Section & { prices?: Record<string, Price> } }) {
  const all = (s.rows ?? []) as unknown as Company[];
  const names = all.map(c => c.name).filter(n => s.prices?.[n]);
  const [on, setOn] = useState<Set<string>>(new Set(names.slice(0, 5)));
  const [range, setRange] = useState<Range>('1D');
  const [pct, setPct] = useState(true); // % first here: the companies trade in different currencies
  const [zero, setZero] = useState(false);
  const colorOf = (id: string) => (names.indexOf(id) % 8) + 1;
  const series = names.map(n => ({ id: n, name: n, points: range === '1D' ? s.prices![n].intraday : s.prices![n].hist }));
  const ch = (n: string) => { const p = s.prices![n]; const pts = p.intraday.length ? p.intraday : p.hist.slice(-2); return pts.length > 1 ? (100 * (pts[pts.length - 1][1] - pts[0][1])) / pts[0][1] : null; };
  return <>
    <div className="chart-controls">
      <SeriesToggles series={series} on={on} setOn={setOn} colorOf={colorOf} />
      <RangeToggle range={range} setRange={setRange} ranges={RANGES.map(r => r[0])} />
    </div>
    <div className="chart-controls">
      <div className="segmented small"><button className={pct ? 'on' : ''} onClick={() => setPct(true)}>% change</button><button className={!pct ? 'on' : ''} onClick={() => setPct(false)}>Price</button></div>
      {!pct && <button className={'chart-chip' + (zero ? ' on' : '')} aria-pressed={zero} onClick={() => setZero(!zero)} title="Start the vertical axis at zero">Start at 0</button>}
    </div>
    <LineChart series={series.filter(x => on.has(x.id) && x.points.length)} colorOf={colorOf} range={range} indexed={pct} zero={zero} decimals={2} />
    <table><tbody>{names.map(n => { const c = ch(n); return <tr key={n}><td>{n}</td><td className="big">{num(s.prices![n].last, 2)} <small className="muted">{s.prices![n].currency}</small></td>
      {c == null ? <td className="muted">–</td> : <td className={'ch ' + (c > 0 ? 'up' : c < 0 ? 'down' : 'flat')}>{c > 0 ? '+' : c < 0 ? '−' : ''}{num(Math.abs(c), 2)}% <small className="muted">last session</small></td>}</tr>; })}</tbody></table>
    <p className="muted tiny">Price is in each company's own listing currency, so compare companies in % change. 1D is the last trading session in 5-minute steps, measured from the previous close. Updated nightly, so 1D is the most recent full session, not live.</p>
  </>;
}

function CompanyValues({ s }: { s: Section & { quarters?: string[]; latest?: string; asOf?: string | null } }) {
  const all = (s.rows ?? []) as unknown as Company[];
  const quarters = s.quarters ?? [];
  const [q, setQ] = useState(s.latest ?? quarters[quarters.length - 1]);
  const [usOnly, setUsOnly] = useState(false);
  const prevQ = quarters[quarters.indexOf(q) - 1];
  const rows = all.filter(c => c.values[q] != null && (!usOnly || c.country === 'United States')).sort((a, b) => b.values[q] - a.values[q]);
  return <>
    <div className="chart-controls">
      <div className="segmented small">{quarters.map(x => <button key={x} className={q === x ? 'on' : ''} onClick={() => setQ(x)}>{x.replace(/ \d{4}$/, '')}</button>)}</div>
      <div className="segmented small"><button className={!usOnly ? 'on' : ''} onClick={() => setUsOnly(false)}>Global</button><button className={usOnly ? 'on' : ''} onClick={() => setUsOnly(true)}>US only</button></div>
    </div>
    <BarChart items={rows.map(c => {
      const ch = prevQ && c.values[prevQ] ? (100 * (c.values[q] - c.values[prevQ])) / c.values[prevQ] : null;
      return { label: `${c.name}${usOnly || c.country === 'United States' ? '' : ` (${c.country})`}`, value: c.values[q], note: ch == null ? (prevQ ? 'new' : undefined) : `${ch > 0 ? '+' : '−'}${Math.abs(ch).toFixed(0)}%` };
    })} format={big} color={usOnly ? 1 : 7} />
    <p className="muted tiny">Market value at the end of {q}{s.asOf && q === s.latest ? ` (list as of ${day(s.asOf)})` : ''}; change vs the quarter before.{usOnly ? ' US companies within the global top 10 — the source ranks the world, not each country.' : ''}</p>
  </>;
}

const TRADE_VIEWS = [['products', 'Products'], ['sectors', 'Sectors'], ['partners', 'Partners'], ['trend', 'Over time'], ['oil', 'Oil']] as const;
const signed = (v: number) => `${v < 0 ? '−' : '+'}${big(Math.abs(v))}`;
function TradeTrend({ c }: { c: TradeCountry }) {
  const t = c.trend ?? [];
  const [range, setRange] = useState<Range>('Max');
  const [on, setOn] = useState<Set<string>>(new Set(['exports', 'imports']));
  if (t.length < 2) return <p className="muted small">No trade history for this country.</p>;
  const mk = (id: string, name: string, f: (x: typeof t[number]) => number) => ({ id, name, points: t.map(x => [`${x.year}-07-01`, +(f(x) / 1e9).toFixed(1)] as Pt) });
  const series = [mk('exports', 'Exports', x => x.exports), mk('imports', 'Imports', x => x.imports), mk('balance', 'Balance', x => x.exports - x.imports)];
  const colorOf = (id: string) => ({ exports: 2, imports: 1, balance: 3 } as Record<string, number>)[id];
  return <>
    <div className="chart-controls"><SeriesToggles series={series} on={on} setOn={setOn} colorOf={colorOf} /><RangeToggle range={range} setRange={setRange} ranges={['5Y']} /></div>
    <LineChart series={series.filter(x => on.has(x.id))} colorOf={colorOf} range={range} decimals={0} />
    <p className="muted tiny">US$ billions a year, goods only (World Bank), {t[0].year}–{t[t.length - 1].year}. Balance = exports minus imports; below zero is a deficit.</p>
  </>;
}

function TradeCard({ s }: { s: Section }) {
  const list = s.countries ?? [];
  const [iso, setIso] = useState(list[0]?.iso3 ?? '');
  const [view, setView] = useState<typeof TRADE_VIEWS[number][0]>('products');
  const [side, setSide] = useState<'exports' | 'imports'>('exports');
  const c = list.find(x => x.iso3 === iso) ?? list[0];
  if (!c) return <p className="muted">Trade data isn't available yet.</p>;
  const picker = <select value={c.iso3} onChange={e => setIso(e.target.value)} aria-label="Country">{list.map(x => <option key={x.iso3} value={x.iso3}>{x.name}</option>)}</select>;
  if (c.missing || !c.totals) return <>
    <div className="chart-controls">{picker}</div>
    <p className="muted small"><Icon name="info" size={15} /> {c.note ?? 'No figures for this country.'}</p>
    {c.trend?.length ? <TradeTrend c={c} /> : null}
  </>;
  const t = c.totals;
  const sideToggle = <div className="segmented small"><button className={side === 'exports' ? 'on' : ''} onClick={() => setSide('exports')}>Exports</button><button className={side === 'imports' ? 'on' : ''} onClick={() => setSide('imports')}>Imports</button></div>;
  const color = side === 'exports' ? 2 : 1;
  return <>
    <div className="chart-controls">{picker}<div className="segmented small wrap">{TRADE_VIEWS.map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>)}</div></div>
    <p className="small trade-head"><b>{c.name} {c.year}</b> · sold <b>{big(t.exports)}</b> · bought <b>{big(t.imports)}</b> · balance <b className={t.balance < 0 ? 'ch down' : 'ch up'}>{signed(t.balance)}</b>{t.gdp ? <span className="muted"> ({t.balance < 0 ? '−' : '+'}{num(Math.abs(100 * t.balance / t.gdp), 1)}% of GDP)</span> : null} <span className="muted">goods only</span></p>
    {view === 'products' && <>{sideToggle}
      <BarChart items={(c.products?.[side] ?? []).map(r => ({ label: r.name, value: r.value, note: `${r.share}%` }))} format={big} color={color} />
      <p className="muted tiny">Ten largest products (HS 4-digit headings) by value; the percent is the share of all {side}. {side === 'exports' ? 'Sold' : 'Bought'} in {c.year}.</p></>}
    {view === 'sectors' && <>{sideToggle}
      <BarChart items={(c.sectors?.[side] ?? []).map(r => ({ label: r.name, value: r.value, note: `${r.share}%` }))} format={big} color={color} />
      <p className="muted tiny">All {side} grouped into broad sectors; computers sit with electronics, not machinery.</p></>}
    {view === 'partners' && <>{sideToggle}
      <BarChart items={(c.partners?.[side] ?? []).map(r => ({ label: r.name, value: r.value, note: r.share != null ? `${r.share}%` : undefined }))} format={big} color={color} />
      <p className="muted tiny">{side === 'exports' ? 'Top eight buyers' : 'Top eight suppliers'}, as a share of all goods {side}.</p></>}
    {view === 'trend' && <TradeTrend c={c} />}
    {view === 'oil' && <>
      <b className="small">Oil bought from</b>{c.oilFrom?.length ? <BarChart items={c.oilFrom.map(r => ({ label: r.name, value: r.value, note: r.share != null ? `${r.share}%` : undefined }))} format={big} color={1} /> : <p className="muted small">No figures.</p>}
      <b className="small">Oil sold to</b>{c.oilTo?.length ? <BarChart items={c.oilTo.map(r => ({ label: r.name, value: r.value, note: r.share != null ? `${r.share}%` : undefined }))} format={big} color={2} /> : <p className="muted small">No figures.</p>}
      <p className="muted tiny">Crude oil and refined petroleum (HS 2709 and 2710), {c.year}.</p></>}
  </>;
}

/** The (i) button on a card: opens a pop-up that explains every number on it, spells out the acronyms and says how to read it. */
function Explainer({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const h = HELP[id];
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [open]);
  if (!h) return null;
  const items = ['world', 'population', 'trade'].includes(id) ? h.items : [...h.items, ...CHART_HELP.map(x => ({ ...x, term: `Chart: ${x.term}` }))];
  return <>
    <button className="help-btn" aria-label={`What the numbers on “${title}” mean`} title="What does this mean?" onClick={() => setOpen(true)}>i</button>
    {open && createPortal(
      <div className="pop-back" onClick={() => setOpen(false)}>
        <div className="pop" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
          <div className="pop-head"><h3>{title}</h3><button className="pop-x" aria-label="Close" onClick={() => setOpen(false)}>×</button></div>
          <p className="pop-intro">{h.intro}</p>
          <dl>{items.map(x => <div key={x.term} className="pop-item"><dt>{x.term}</dt><dd>{x.what}{x.read ? <><br /><span className="muted"><b>How to read it:</b> {x.read}</span></> : null}</dd></div>)}</dl>
        </div>
      </div>, document.body)}
  </>;
}

export function Dashboard() {
  const [d, setD] = useState<Dash | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { fetch(dataUrl('dashboard.json')).then(r => r.json()).then(setD).catch(() => setErr(true)); }, []);
  if (err) return <div className="dashboard"><h1>Dashboard</h1><p className="muted">The dashboard data hasn't been built yet.</p></div>;
  if (!d) return <div className="dashboard"><h1>Dashboard</h1><p className="muted">Loading…</p></div>;
  const wide = (s: Section) => ['markets', 'oil', 'world', 'trade', 'petroleum', 'cbpol', 'intlInflation', 'intlJobs', 'companies', 'producer', 'growth', 'credit', 'stress', 'liquidity', 'worldstocks', 'commodities'].includes(s.id);

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="muted small">Numbers worth knowing, refreshed every night · last update {new Date(d.updated).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}. Tap the coloured chips to show or hide lines; hover or touch a chart for values.</p>
      <div className="dash-grid">
        {d.sections.map(s => (
          <section key={s.id} className={'dash-card' + (wide(s) ? ' wide' : '')}>
            <h2 className="dash-h"><span>{s.title}</span><Explainer id={s.id} title={s.title} /></h2>
            {s.kind === 'pending' ? <p className="muted"><Icon name="info" size={15} /> {s.note}</p>
            : s.kind === 'table' ? <WorldCard s={s} />
            : s.kind === 'level' ? <LevelCard s={s} />
            : s.kind === 'trade' ? <TradeCard s={s} />
            : s.kind === 'companies' ? <CompaniesCard s={s} />
            : s.kind === 'petroleum' ? <PetroleumCard s={s} />
            : s.kind === 'policy' ? <>
                <SeriesChart s={s} rows={s.rows!} unit="%" step ranges={['1Y', '5Y']} />
                <div className="table-scroll"><table>
                  <thead><tr><th>Central bank</th><th>Rate</th><th>Last change</th><th>1Y</th></tr></thead>
                  <tbody>{s.rows!.map(r => r.missing ? null : <tr key={r.id}><td>{r.name}</td><td className="big">{num(r.value!, 2)}%</td>
                    <td className="muted">{r.since ? `${day(r.since)}${r.from != null ? ` (from ${num(r.from, 2)}%)` : ''}` : '–'}</td><Change k="y1" v={r.y1} mode="pp" /></tr>)}</tbody>
                </table></div>
              </>
            : s.kind === 'population' ? <>
                {s.world?.value && <p className="small">World population <b>{people(s.world.value)}</b> ({s.world.year}){s.world.growth != null ? <>, growing {num(s.world.growth, 2)}% a year</> : null}</p>}
                <BarChart items={s.rows!.map(r => ({ label: r.name, value: r.value!, note: r.share != null ? `${r.share}% of the world` : undefined }))} format={people} />
                <details className="table-view"><summary>Table</summary><table>
                  <thead><tr><th>Country</th><th>Population</th><th>Share</th><th>Growth a year</th></tr></thead>
                  <tbody>{s.rows!.map((r, i) => <tr key={r.iso3}><td><span className="rank">{i + 1}</span>{r.name}</td><td>{people(r.value!)}</td><td>{r.share != null ? `${r.share}%` : '–'}</td><td>{r.growth != null ? `${num(r.growth, 2)}%` : '–'}</td></tr>)}</tbody>
                </table></details>
                <p className="muted tiny">{s.rows![0]?.year} estimates.</p>
              </>
            : s.kind === 'unemployment' ? <>
                <SeriesChart s={s} rows={s.rows!.filter(r => r.hist?.length)} unit="%" ranges={['1Y', '5Y']} decimals={1} />
                <table><tbody>{s.rows!.map(r => r.missing ? null : <tr key={r.id}><td>{r.name}</td><td className="big">{num(r.value!, 1)}%</td>
                  <td className="muted">{r.prev != null ? `prev. ${num(r.prev, 1)}%` : r.annual ? 'annual estimate' : ''}</td><td className="muted tiny">{r.annual ? r.asOf : month(r.asOf)}</td></tr>)}</tbody></table>
              </>
            : s.kind === 'yoy' ? <>
                <SeriesChart s={s} rows={s.rows!.filter(r => !r.missing)} unit="%" refLine={s.id === 'inflation' ? { value: 2, label: 'Fed target 2%' } : undefined} ranges={['1Y', '5Y']} decimals={1} />
                <table>
                  <thead><tr><th></th><th>Year on year</th><th>Month before</th><th></th></tr></thead>
                  <tbody>{s.rows!.filter(r => !r.missing).map(r => <tr key={r.id}><td>{r.name}</td><td className="big">{r.value != null ? `${num(r.value, 1)}${r.unit === 'pp' ? ' pp' : '%'}` : '–'}</td><td className="muted">{r.prev != null ? `${num(r.prev, 1)}${r.unit === 'pp' ? ' pp' : '%'}` : '–'}</td><td className="muted tiny">{month(r.asOf)}</td></tr>)}</tbody>
                </table>
              </>
            : s.kind === 'monthly' ? <>
                <SeriesChart s={s} rows={s.rows!.filter(r => r.id === 'UNRATE')} unit="%" ranges={['1Y', '5Y']} decimals={1} />
                <table>
                  <tbody>{s.rows!.map(r => <tr key={r.id}><td>{r.name}</td>
                    <td className="big">{r.unit === '$' ? `$${num(r.value!, 2)}` : `${num(r.value!, 1)}%`}</td>
                    <td className="muted">{r.yoy != null ? `${r.yoy > 0 ? '+' : ''}${num(r.yoy, 1)}% y/y` : r.prev != null ? `prev. ${num(r.prev, 1)}%` : ''}</td>
                    <td className="muted tiny">{month(r.asOf)}</td></tr>)}</tbody>
                </table>
              </>
            : <>
                <SeriesChart s={s} rows={s.rows!} unit={s.mode === 'pp' ? '%' : ''} indexed={['markets', 'fx', 'worldstocks', 'commodities'].includes(s.id)} />
                <ChangeTable s={s} />
              </>}
            {s.note && s.kind !== 'pending' && <p className="muted tiny">{s.note}</p>}
            <p className="muted tiny source">Source: {s.source}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
