// My changes: the edits waiting on this device, and the button that sends them all as one pull request.
import { useState } from 'react';
import { removeChange, sendAll, useChanges, type Change } from '../basket';
import { getToken, type Sent } from '../github';
import { TokenSetup } from './EditCard';
import { Icon } from './Icons';

const label = (c: Change) => (c.kind === 'upload' ? `Picture ${c.path.split('/').pop()}` : c.kind === 'request' ? `Request: ${c.where}` : c.where);

/** The list (each change can be taken out) and Send all. `compact`: just a line and the button (under an editor). */
export function MyChanges({ compact, onOpen }: { compact?: boolean; onOpen?: (c: Change) => void }) {
  const all = useChanges();
  const [why, setWhy] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [tokenOk, setTokenOk] = useState(!!getToken());
  const cards = all.filter(c => c.kind !== 'upload');
  const send = async () => {
    setBusy(true); setErr(null);
    try { setSent(await sendAll(why)); setWhy(''); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  if (sent) return (
    <div className="my-changes edit-sent">
      <p><Icon name="check" size={18} /> Sent as one pull request: <a href={sent.url} target="_blank" rel="noreferrer">#{sent.number}</a>.</p>
      <p className="muted small">GitHub checks it in a minute or two. Open it and press <b>Merge</b> when the check is green; the app updates a few minutes after that.</p>
      <button className="btn small" onClick={() => setSent(null)}>OK</button>
    </div>
  );
  if (!cards.length) return compact ? null : <div className="my-changes"><p className="muted small">No changes waiting. Edit a card and press <b>Save change</b>; when you're done, send them all at once as one pull request.</p></div>;
  return (
    <div className={'my-changes' + (compact ? ' compact' : '')}>
      <b><Icon name="save" size={15} /> My changes · {cards.length} waiting</b>
      {!compact && <ul className="change-list">{all.filter(c => c.kind !== 'upload').map(c => (
        <li key={c.key}>
          <button className="link grow" onClick={() => onOpen?.(c)} disabled={!onOpen || c.kind === 'request'}>{label(c)}</button>
          <button className="btn ghost small icon-btn" onClick={() => removeChange(c.key)} aria-label={`Take out ${label(c)}`} title="Take this change out"><Icon name="x" size={14} /></button>
        </li>))}</ul>}
      {!tokenOk ? <TokenSetup onDone={() => setTokenOk(true)} /> : <>
        {!compact && <input className="edit-why" placeholder="What's this batch about? (optional, for the pull request)" value={why} onChange={e => setWhy(e.target.value)} />}
        <button className="btn primary" disabled={busy} onClick={send}>{busy ? 'Sending…' : `Send all ${cards.length} as one pull request`}</button>
      </>}
      {err && <p className="token-err">{err}</p>}
      {!compact && <p className="muted small">Changes stay on this device until you send them. The repository is public, so anyone can see what you send, pictures included.</p>}
    </div>
  );
}
