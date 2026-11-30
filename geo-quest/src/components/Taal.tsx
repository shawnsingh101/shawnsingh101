// A ghar and the taal it's commonly sung in: the beats (matras) as boxes grouped into their divisions (vibhag), with
// the clap (taali, X for sam) or wave (khali, 0) that opens each division and the tabla's theka under it. A deck's
// `ghar:` anchor draws it in the lesson; a ```taal block draws the whole ghar → taal table. Data: src/sggs.ts.
import { TAALS, taalOf, type Taal } from '../sggs';

export function TaalBeats({ t }: { t: Taal }) {
  if (!t.vibhag) return <p className="muted small">{t.matras} beats, {t.taalis} claps. No single standard division of the beats; ask your kirtan teacher.</p>;
  const bols = t.theka?.split('|').map(x => x.trim().split(/\s+/)) ?? [];
  let beat = 0;
  return (
    <div className="taal-beats" aria-label={`${t.name}: ${t.matras} beats in ${t.vibhag.join(' + ')}`}>
      {t.vibhag.map((n, v) => (
        <div key={v} className={'taal-vib' + (t.marks?.[v] === '0' ? ' khali' : '')}>
          <span className="taal-mark" title={t.marks?.[v] === '0' ? 'khali (wave)' : t.marks?.[v] === 'X' ? 'sam (first clap)' : 'taali (clap)'}>{t.marks?.[v]}</span>
          <div>{Array.from({ length: n }, (_, k) => { beat++; return <span key={k} className="taal-beat"><small>{beat}</small>{bols[v]?.[k] ?? ''}</span>; })}</div>
        </div>
      ))}
    </div>
  );
}

/** One ghar, as a deck's anchor shows it. */
export function GharTaal({ ghar }: { ghar: number }) {
  const t = taalOf(ghar);
  if (!t) return null;
  return (
    <div className="taal">
      <p><b>Ghar {ghar}</b> is commonly sung in <b>{t.name}</b>: {t.matras} beats, {t.taalis} {t.taalis === 1 ? 'clap' : 'claps'}{t.note ? ` (${t.note})` : ''}.</p>
      <TaalBeats t={t} />
    </div>
  );
}

/** The whole table: a ```taal block in a lesson. */
export function TaalTable() {
  return (
    <div className="taal">
      <div className="lesson-table"><table>
        <thead><tr><th>Ghar</th><th>Taal</th><th>Beats</th><th>Claps</th></tr></thead>
        <tbody>{TAALS.map(t => <tr key={t.ghar}><td>{t.ghar}</td><td>{t.name}{t.note ? <small className="muted"> · {t.note}</small> : null}</td><td>{t.matras}</td><td>{t.taalis}</td></tr>)}</tbody>
      </table></div>
      {TAALS.filter(t => t.vibhag).map(t => <div key={t.ghar} className="taal-row"><p className="small"><b>Ghar {t.ghar} · {t.name}</b> · {t.vibhag!.join(' + ')}</p><TaalBeats t={t} /></div>)}
      <p className="muted small">X is sam, the first clap; numbers are the claps (taali); 0 is the wave (khali). The list is the one Gurmat Sangeet teachers commonly give (SikhiWiki, SearchGurbani); what a ghar means is debated, and ghars 5–17 have no single standard form.</p>
    </div>
  );
}
