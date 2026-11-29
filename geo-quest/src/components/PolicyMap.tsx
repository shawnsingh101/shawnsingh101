// The Policy subject's map: every bucket a policy topic can be filed in, lit where there are decks. CAP's 21 major
// topics (any country) or, for the United States, the CRS's 32 policy areas (src/policy.ts). Tap a topic to see its
// subtopics and the decks filed there; tap a deck to open it.
import { useState } from 'react';
import { CAP, CRS } from '../policy';
import { DECKS, type Deck } from '../notes';

export function PolicyMap({ onDeck }: { onDeck: (deckId: string) => void }) {
  const [view, setView] = useState<'cap' | 'crs'>('cap');
  const [sel, setSel] = useState<number | string | null>(null);
  const decks = DECKS.filter(d => d.cap.length || d.crs.length);
  const inTopic = (code: number) => decks.filter(d => d.cap.some(c => Math.floor(c / 100) === code));
  const inSub = (code: number) => decks.filter(d => d.cap.includes(code));
  const inArea = (a: string) => decks.filter(d => d.crs.includes(a));
  const deckList = (ds: Deck[]) => ds.length ? <ul className="pm-decks">{ds.map(d => <li key={d.id}><button onClick={() => onDeck(d.id)}>{d.title}<small> · {d.path.join(' › ')}</small></button></li>)}</ul> : null;
  const topic = typeof sel === 'number' ? CAP.find(t => t.code === sel) : undefined;
  return (
    <section className="geotime pm">
      <header className="geotime-head">
        <div>
          <h2>The policy map</h2>
          <p className="muted small">Every topic a government makes policy on, in one set of buckets that don’t overlap. Lit buckets have decks; ask for a topic and it’s filed in its bucket.</p>
        </div>
        <div className="segmented small" role="group" aria-label="Scheme">
          <button className={view === 'cap' ? 'on' : ''} onClick={() => { setView('cap'); setSel(null); }}>Any country (CAP)</button>
          <button className={view === 'crs' ? 'on' : ''} onClick={() => { setView('crs'); setSel(null); }}>US Congress (CRS)</button>
        </div>
      </header>
      {view === 'cap' ? <>
        <div className="pm-grid">
          {CAP.map(t => { const n = inTopic(t.code).length; return (
            <button key={t.code} className={'pm-tile' + (n ? ' lit' : '') + (sel === t.code ? ' sel' : '')} onClick={() => setSel(sel === t.code ? null : t.code)} title={t.about}>
              <small>{t.code}</small><b>{t.name}</b>{n ? <span className="pm-n">{n}</span> : null}
            </button>); })}
        </div>
        {topic && <div className="pm-detail">
          <p><b>{topic.code}. {topic.name}</b>: {topic.about}. <span className="muted">In Congress’s scheme: {topic.crs.join('; ')}.</span></p>
          <div className="pm-subs">
            {topic.subs.map(([c, name]) => { const ds = inSub(c); return (
              <div key={c} className={'pm-sub' + (ds.length ? ' lit' : '')}><span><small>{c}</small> {name}</span>{deckList(ds)}</div>); })}
          </div>
        </div>}
        <p className="muted bj-credit">Topics and codes: the Comparative Agendas Project master codebook (comparativeagendas.net). Descriptions in our words.</p>
      </> : <>
        <div className="pm-grid crs">
          {CRS.map(a => { const n = inArea(a).length; return (
            <button key={a} className={'pm-tile' + (n ? ' lit' : '') + (sel === a ? ' sel' : '')} onClick={() => setSel(sel === a ? null : a)}>
              <b>{a}</b>{n ? <span className="pm-n">{n}</span> : null}
            </button>); })}
        </div>
        {typeof sel === 'string' && <div className="pm-detail">
          <p><b>{sel}</b> <span className="muted">· CAP topics: {CAP.filter(t => t.crs.includes(sel)).map(t => `${t.code} ${t.name}`).join('; ') || 'none'}</span></p>
          {deckList(inArea(sel)) ?? <p className="muted small">No decks here yet.</p>}
        </div>}
        <p className="muted bj-credit">The 32 policy areas the Congressional Research Service gives every bill in Congress (congress.gov). Decks are also listed under By CRS policy area.</p>
      </>}
    </section>
  );
}
