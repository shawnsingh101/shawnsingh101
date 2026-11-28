// Edit a card, from the study screen: every card has it. A hand-written card opens its lines in the deck file; a
// collection card (art, buildings, people…) its facts; anything else a note for later. The change goes into My changes,
// sent with the others as one pull request (src/basket.ts); a GitHub Action checks it with `npm run audit` first.
import { useState } from 'react';
import { cardBlock, cardSource } from '../notes';
import { checkToken, getToken, OWNER, REPO, setToken } from '../github';
import { Popup } from './Settings';
import { reloadApp, saveDeviceDeck } from '../srs';
import { Icon } from './Icons';
import { FactsEditor, RequestEditor, TextEditor } from './CardEditor';
import { MyChanges } from './MyChanges';
import { groupOf, sectionChain, type CardRef } from '../cards';
import type { Place } from '../types';

/** How to make a fine-grained token, then a box to paste it in. Used by the editor and by Settings. */
export function TokenSetup({ onDone }: { onDone?: () => void }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [has, setHas] = useState(!!getToken());
  const save = async () => {
    setBusy(true); setErr(null);
    try { await checkToken(value.trim()); setToken(value.trim()); setHas(true); setValue(''); onDone?.(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  if (has) return (
    <div className="token">
      <p><Icon name="check" size={16} /> This device can send edits to GitHub.</p>
      <button className="btn small" onClick={() => { setToken(null); setHas(false); }}>Remove the token from this device</button>
    </div>
  );
  return (
    <div className="token">
      <p>To send edits, the app needs a key from GitHub (a “fine-grained token”) that can change only this app's repository. You make it once:</p>
      <ol className="token-steps">
        <li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">GitHub › New fine-grained token</a> and sign in as {OWNER}.</li>
        <li><b>Token name</b>: Intelligence Quest edits. <b>Expiration</b>: 90 days, or a date up to a year away (you'll make a new one then).</li>
        <li><b>Repository access</b>: choose <i>Only select repositories</i>, then pick <b>{OWNER}/{REPO}</b>.</li>
        <li><b>Permissions</b> › Repository permissions: set <b>Contents</b> to <i>Read and write</i> and <b>Pull requests</b> to <i>Read and write</i>. Leave everything else alone.</li>
        <li>Press <b>Generate token</b>, copy it (it starts with <code>github_pat_</code>) and paste it here.</li>
      </ol>
      <label className="token-field">
        <input type="password" autoComplete="off" spellCheck={false} placeholder="github_pat_…" value={value} onChange={e => setValue(e.target.value)} />
        <button className="btn small primary" disabled={!value.trim() || busy} onClick={save}>{busy ? 'Checking…' : 'Save'}</button>
      </label>
      {err && <p className="token-err">{err}</p>}
      <p className="muted small">The token stays on this device only: it isn't in backups and goes nowhere but GitHub. Anyone using this device could send edits with it; remove it here any time.</p>
    </div>
  );
}

/** Where a card sits, for My changes and the pull request: "Art › Famous works › Mona Lisa". */
export function whereOf(c: Place) {
  const g = groupOf(c);
  return [...(g ? sectionChain(g.section).slice(0, 1) : []), g?.name, c.name].filter((x, i, a) => x && a.indexOf(x) === i).join(' › ');
}

/** The editor for any card, as a pop-up. */
export function EditCard({ cardRef, onClose }: { cardRef: CardRef; onClose: () => void }) {
  const [saved, setSaved] = useState(false);
  const c = cardRef.country;
  const src = cardRef.kind === 'note' ? cardSource(c.id) : null;
  const done = () => setSaved(true);
  const footer = ({ dirty, ok, save }: { dirty: boolean; ok: boolean; save: () => void; text?: string }) => (
    <div className="row edit-actions">
      <button className="btn" onClick={onClose}>Close</button>
      {src?.device
        ? <button className="btn primary" disabled={!dirty || !ok} onClick={save}>Save on this device</button>
        : <button className="btn primary" disabled={!dirty || !ok} onClick={save}><Icon name="save" size={15} /> Save change</button>}
    </div>
  );
  let editor;
  if (src) {
    // A device deck is saved straight to this device (the app restarts to load it); a repo deck goes to My changes.
    const toDevice = (next: string) => { const ls = src.text.split('\n'), [a, b] = cardBlock(src.text, src.line); saveDeviceDeck(src.deck.file, [...ls.slice(0, a), ...next.split('\n'), ...ls.slice(b)].join('\n')); reloadApp(); };
    editor = <TextEditor deck={src.deck} text={src.text} line={src.line} onSaved={done} footer={src.device ? (st => footer({ ...st, save: () => toDevice(st.text ?? '') })) : footer} />;
  } else if (c.layer === 'art' && cardRef.kind !== 'note') editor = <FactsEditor place={c} where={whereOf(c)} onSaved={done} footer={footer} />;
  else editor = <RequestEditor where={`${whereOf(c)} (${cardRef.kind})`} onSaved={done} />;
  return (
    <Popup title="Edit card" onClose={onClose}>
      {saved ? <div className="edit-sent">
        <p><Icon name="check" size={18} /> Saved in My changes.</p>
        <p className="muted small">Keep studying and fix more cards as you go (or use <b>Library › Browse</b>), then send them all together as one pull request.</p>
        <MyChanges compact />
        <button className="btn" onClick={onClose}>Back to studying</button>
      </div> : editor}
    </Popup>
  );
}
