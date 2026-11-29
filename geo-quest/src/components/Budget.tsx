// The US federal budget as a picture: spending and revenue as two columns of blocks drawn to the same scale, so the
// deficit is the gap on top of revenue; then the debt, held by the public and owed to the trust funds, against the
// debt limit. Tap a block to read about it. Numbers from data/budget.json (src/budget.ts), refreshed nightly.
import { useRef, useState } from 'react';
import { BUDGET, BUDGET_CARDS, deficit, fyRange, kinds, money, pct, revenue, short, spending, type Slice } from '../budget';

const H = 440; // height of the spending column, px
const INK = '#1d1d1f';
const fmtDate = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

type Pick = { side: 'spend' | 'rev' | 'gap'; s: Slice };

export function BudgetChart() {
  const b = BUDGET;
  const [view, setView] = useState<'category' | 'kind'>('category');
  const spend = view === 'category' ? spending() : kinds(), rev = revenue();
  const [sel, setSel] = useState<Pick>({ side: 'spend', s: spend[0] });
  const card = useRef<HTMLElement>(null);
  const out = b.year.totalOutlays, rec = b.year.totalReceipts, gdp = b.gdp.year, gap = deficit();
  const px = (bn: number) => (Math.max(bn, 0) / out) * H;
  const pick = (p: Pick) => { setSel(p); if (window.matchMedia('(max-width: 760px)').matches) setTimeout(() => card.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30); };
  const gapSlice: Slice = { key: 'deficit', name: 'The deficit', color: 'transparent', amount: gap, prior: b.prior.totalOutlays - b.prior.totalReceipts, about: 'What the government spent beyond what it took in, borrowed by selling Treasury bills, notes and bonds. Each year’s deficit adds to the debt' };
  const column = (slices: Slice[], side: Pick['side']) => slices.map(s => {
    const h = px(s.amount), on = sel.s.key === s.key && sel.side === side;
    return (
      <button key={s.key} className={'bud-block' + (on ? ' sel' : '')} style={{ height: h, background: s.color, color: INK }} title={`${s.name} · ${short(s.amount)}`} onClick={() => pick({ side, s })}>
        {h >= 30 ? <><b>{s.name}</b><small>{short(s.amount)}</small></> : h >= 16 ? <b>{s.name}</b> : null}
      </button>
    );
  });
  const whole = sel.side === 'rev' ? rec : out;
  const de = b.debt.end, now = b.debtNow, lim = b.limit;
  const room = lim.limit - lim.subject;
  const dpx = (bn: number) => `${(100 * bn) / Math.max(lim.limit, now.total)}%`;

  return (
    <section className="geotime bud">
      <header className="geotime-head">
        <div>
          <h2>The federal budget as a picture</h2>
          <p className="muted small">Fiscal year {b.fy} ({fyRange(b.fy)}), from the Treasury’s year-end statement. Both columns are drawn to the same scale: the empty space over revenue is the deficit. Tap a block.</p>
        </div>
        <div className="segmented small" role="group" aria-label="Spending shown">
          <button className={view === 'category' ? 'on' : ''} onClick={() => { setView('category'); setSel({ side: 'spend', s: spending()[0] }); }}>By category</button>
          <button className={view === 'kind' ? 'on' : ''} onClick={() => { setView('kind'); setSel({ side: 'spend', s: kinds()[0] }); }}>By kind</button>
        </div>
      </header>
      <div className="geotime-body">
        <div className="bud-cols" style={{ height: H + 22 }}>
          <div className="bud-col"><span className="col-head">Spending · {short(out)}</span><div className="bud-stack" style={{ height: H }}>{column(spend, 'spend')}</div></div>
          <div className="bud-col"><span className="col-head">Revenue · {short(rec)}</span>
            <div className="bud-stack" style={{ height: H }}>
              <button className={'bud-block bud-gap' + (sel.side === 'gap' ? ' sel' : '')} style={{ height: px(gap) }} onClick={() => pick({ side: 'gap', s: gapSlice })}><b>Deficit</b><small>{short(gap)}</small></button>
              {column(rev, 'rev')}
            </div>
          </div>
        </div>
        {/* Slices too thin to label in the columns, as buttons, so every one can be read. */}
        {[...spend.map(s => ['spend', s] as const), ...rev.map(s => ['rev', s] as const)].some(([, s]) => px(s.amount) < 30) && <p className="bud-small small">Thin slices: {[...spend.map(s => ['spend', s] as const), ...rev.map(s => ['rev', s] as const)].filter(([, s]) => px(s.amount) < 30).map(([side, s]) => (
          <button key={side + s.key} className={'bud-chip' + (sel.s.key === s.key && sel.side === side ? ' sel' : '')} onClick={() => pick({ side, s })}><i style={{ background: s.color }} />{side === 'rev' && s.key === 'rest' ? 'Other revenue' : s.name} {short(s.amount)}</button>))}</p>}
        <aside className="geotime-card" ref={card}>
          <p className="crumbs">{sel.side === 'rev' ? 'Revenue' : sel.side === 'gap' ? 'Spending minus revenue' : view === 'kind' ? 'Spending by kind' : 'Spending by category'} · FY{b.fy}</p>
          <h3>{sel.s.color !== 'transparent' && <i style={{ background: sel.s.color }} />}{sel.s.name}</h3>
          <p className="when"><b>{money(sel.s.amount, 2)}</b>{sel.side !== 'gap' && <> · {pct(sel.s.amount, whole)} of {sel.side === 'rev' ? 'revenue' : 'spending'}</>} <span className="muted">· {pct(sel.s.amount, gdp, 1)} of GDP</span></p>
          {sel.s.prior != null && <p className="muted small">Fiscal year {b.fy - 1}: {money(sel.s.prior, 2)} ({sel.s.amount >= sel.s.prior ? 'up' : 'down'} {money(Math.abs(sel.s.amount - sel.s.prior))}).</p>}
          <p>{sel.s.about}.</p>
          {sel.side === 'rev' && <p className="muted small">How each of these taxes works, its history, and a family’s return line by line: Policy › Macroeconomics › Taxes.</p>}
          {view === 'kind' && sel.side === 'spend' && sel.s.key !== 'netInterest' && <p className="muted small">The split between mandatory and discretionary comes from {b.split.source}; the total and net interest are the Treasury’s.</p>}
        </aside>
      </div>
      <div className="bud-debt">
        <h3>The debt</h3>
        <div className="bud-bar" role="img" aria-label={`Total debt ${short(now.total)}: ${short(now.public)} held by the public and ${short(now.intragov)} intragovernmental; the debt limit is ${short(lim.limit)}`}>
          <i className="pub" style={{ width: dpx(now.public) }} />
          <i className="intra" style={{ width: dpx(now.intragov) }} />
          <span className="limit" style={{ left: dpx(lim.limit) }} />
        </div>
        <p className="bud-legend small">
          <span><i className="pub" /> Held by the public {short(now.public)}</span>
          <span><i className="intra" /> Owed to its own trust funds {short(now.intragov)}</span>
          <span><i className="limit" /> Debt limit {short(lim.limit)}</span>
        </p>
        <p className="small">On {fmtDate(now.date)} the total debt was <b>{money(now.total, 2)}</b>. The debt subject to the limit was {money(lim.subject, 2)}, leaving <b>{money(room)}</b> of room under the limit.</p>
        <p className="small muted">At the end of fiscal year {b.fy}: held by the public {money(de.public, 2)} (<b>{pct(de.public, gdp)} of GDP</b>), total {money(de.total, 2)} ({pct(de.total, gdp)} of GDP). The deficit adds to the debt held by the public; trust-fund surpluses add to both the total and the intragovernmental part.</p>
      </div>
      <p className="muted small bud-src">Sources: Treasury Fiscal Data (Monthly Treasury Statement, Debt to the Penny, Daily Treasury Statement), as in <a href="https://fiscaldata.treasury.gov/americas-finance-guide/" target="_blank" rel="noreferrer">America’s Finance Guide</a>; GDP from BEA. Updated {fmtDate(b.updated)}.</p>
    </section>
  );
}

/** A `[budget: spending]` card: the blocks sized by dollars with their amounts, names blank until flipped. */
export function BudgetCard({ which, revealed }: { which: string; revealed: boolean }) {
  const slices = BUDGET_CARDS[which]?.();
  if (!slices) return null;
  const total = slices.reduce((a, s) => a + s.amount, 0);
  return (
    <div className="bud-card">
      {slices.map(s => (
        <div key={s.key} className={'bud-cblock' + (revealed || s.key === 'rest' ? ' shown' : '')} style={{ flexGrow: Math.max(s.amount, 0), background: revealed || s.key === 'rest' ? s.color : undefined, color: revealed || s.key === 'rest' ? INK : undefined }}>
          <b>{revealed || s.key === 'rest' ? s.name : '?'}</b><small>{short(s.amount)} · {pct(s.amount, total)}</small>
        </div>
      ))}
    </div>
  );
}
