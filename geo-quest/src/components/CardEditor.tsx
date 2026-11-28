// The card editors used by Browse and by Edit on a card while studying:
// - TextEditor: a hand-written card's lines in its deck file, with an Insert bar that writes the syntax for you
//   (a Commons picture, a picture of your own, a blank, a native name, a note…), a check of every picture line, and a
//   live preview where a picture can be resized by dragging its corner.
// - FactsEditor: a collection entry (an artwork, a building, a person, an animal…): its name, picture, maker, year, place.
// - RequestEditor: a card the app can't change itself (a country, a river, a president): a note for later.
// Nothing is sent from here: changes go into My changes (src/basket.ts) and are sent together as one pull request.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cardBlock, parseDeck, type Deck, type NoteCard } from '../notes';
import { addUpload, pendingFact, pendingText, putFact, putRequest, putText } from '../basket';
import { Picture } from './Picture';
import { Icon } from './Icons';
import { Rich } from './Code';
import { makerOf } from '../cards';
import type { Place } from '../types';

// ── Pictures ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** A Commons file name from whatever was pasted: a file page, an upload.wikimedia.org address, "File:…", or the name. */
export function commonsFile(s: string): string | null {
  const t = s.trim();
  if (!t) return null;
  try {
    if (/^https?:\/\//i.test(t)) {
      const u = new URL(t);
      if (/upload\.wikimedia\.org$/.test(u.hostname)) {
        // …/commons/thumb/a/ab/Name.jpg/640px-Name.jpg or …/commons/a/ab/Name.jpg
        const bits = u.pathname.split('/'), i = bits.indexOf('thumb');
        return decodeURIComponent(i >= 0 ? bits[i + 3] : bits[bits.length - 1]).replace(/_/g, ' ');
      }
      const f = /(?:File|Image|Special:FilePath)[:/](.+)$/i.exec(decodeURIComponent(u.pathname + u.hash));
      if (/wiki(media|pedia)\.org$/.test(u.hostname) && f) return f[1].replace(/^#?/, '').split('#')[0].replace(/_/g, ' ');
      const m = /#\/media\/File:(.+)$/.exec(decodeURIComponent(u.hash)); // a Wikipedia article's picture viewer
      if (m) return m[1].replace(/_/g, ' ');
      return null;
    }
  } catch { return null; }
  const name = t.replace(/^(File|Image):/i, '').replace(/_/g, ' ');
  return /\.(jpe?g|png|gif|svg|tiff?|webp)$/i.test(name) ? name : null;
}
const PIC_LINE = /^!\[([^\]]*)\]\((.+)\)$/;
/** Is this picture line one the app can read? (Same rule as the audit, tests/audit-decks.ts.) */
export const pictureLineOk = (l: string) => /^!\[[^\]]*\]\((commons:.+|https?:\/\/.+|uploads\/.+|figures\/.+)\)$/.test(l.trim());
/** Turn a broken picture line into a good one where it's clear what was meant ("![File.jpg)" → "![](commons:File.jpg)"). */
export function repairPictureLine(l: string): string | null {
  const t = l.trim().replace(/^!\[?/, '').replace(/\)$/, '');
  const at = t.indexOf('](');
  const [cap, src] = at >= 0 ? [t.slice(0, at).trim(), t.slice(at + 2).trim()] : ['', t.replace(/\]$/, '').trim()];
  const file = src.startsWith('commons:') ? src.slice(8).trim() : commonsFile(src) ?? commonsFile(src.replace(/^\(/, ''));
  if (!file) return null;
  return `![${cap || file.replace(/\.[a-z]+$/i, '')}](commons:${file})`;
}

/** Shrink a picture on this device before it's kept: at most 1600 pixels on the long side, as a JPEG. */
export async function shrinkImage(file: Blob, max = 1600): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // a transparent screenshot gets a white page
  g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
const firstImage = (d: DataTransfer | null) => [...(d?.files ?? [])].find(f => f.type.startsWith('image/')) ?? null;

/** A picture in the preview with a handle in its corner: drag it to make the picture smaller or larger. */
function Resizable({ pic, onWidth }: { pic: NonNullable<NoteCard['picture']>; onWidth: (w: number | null) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<number | null>(null);
  const start = (e: React.PointerEvent) => {
    e.preventDefault();
    const el = box.current!, x0 = e.clientX, w0 = el.getBoundingClientRect().width, full = el.parentElement!.getBoundingClientRect().width;
    let w = w0;
    const move = (ev: PointerEvent) => { w = Math.max(80, Math.min(full, w0 + ev.clientX - x0)); setLive(w); };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); setLive(null); onWidth(w >= full - 4 ? null : Math.round(w)); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const width = live ?? pic.width;
  return (
    <div className="resizable" ref={box} style={width ? { width } : undefined}>
      <Picture file={pic.file} url={pic.url} caption={pic.caption} single width={width ?? undefined} />
      <button className="resize-handle" onPointerDown={start} aria-label="Drag to resize the picture" title="Drag to resize" />
      <small className="muted resize-size">{width ? `${Math.round(width)} px wide` : 'full width'}{pic.width && !live ? <> · <button className="link" onClick={() => onWidth(null)}>full size</button></> : null}</small>
    </div>
  );
}

// ── Preview ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** A card as it will read: the blank filled in and marked, its picture, note, and names in their own language. */
export function CardPreview({ card, onWidth }: { card: NoteCard; onWidth?: (w: number | null) => void }) {
  const blank = (a: string) => <b className="pv-blank">{a}</b>;
  return (
    <div className="pv-card">
      {card.context && <small className="muted pv-context">{card.context}</small>}
      <p className="pv-q">
        {card.parts ? card.parts.map((x, i) => typeof x === 'string' ? <Rich key={i} before={x} /> : <span key={i}>{blank(x.answer)}</span>)
          : card.front ? <><Rich before={card.pre} /><br /><span className="pv-arrow">→ </span>{blank(card.answer)}</>
          : <><Rich before={card.pre} />{blank(card.answer)}<Rich before={card.post} /></>}
        {card.hint && <small className="muted"> (asks: {card.hint})</small>}
      </p>
      {card.native.length > 0 && <p className="small pv-native">{card.native.map(n => `${n.name}${n.roman ? ` ${n.roman}` : ''} (${n.lang})`).join(' · ')}</p>}
      {card.species && <p className="small"><i>{card.species}</i></p>}
      {card.note && <p className="small muted">{card.note}</p>}
      {card.picture && (onWidth ? <Resizable pic={card.picture} onWidth={onWidth} /> : <Picture file={card.picture.file} url={card.picture.url} caption={card.picture.caption} single width={card.picture.width} />)}
    </div>
  );
}

// ── Text cards ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The Insert bar: each button writes one piece of the deck syntax (decks/README.md), so it never has to be typed. */
const INSERTS: { id: string; label: string; icon: Parameters<typeof Icon>[0]['name']; tip: string }[] = [
  { id: 'commons', label: 'Commons picture', icon: 'image', tip: 'A picture from Wikimedia Commons: paste its link or file name' },
  { id: 'upload', label: 'My picture', icon: 'plus', tip: 'A photo or screenshot of your own (you can also paste or drop it into the box)' },
  { id: 'blank', label: 'Blank', icon: 'pencil', tip: 'Hide the selected words: {{answer|what?}}' },
  { id: 'native', label: 'Native name', icon: 'sound', tip: 'The name in its own language, with a speaker button' },
  { id: 'note', label: 'Note', icon: 'info', tip: 'A line shown after the answer' },
  { id: 'species', label: 'Species', icon: 'tree', tip: 'The scientific name of a plant or animal' },
  { id: 'source', label: 'Source link', icon: 'book', tip: 'Where the fact comes from' },
];

export function TextEditor({ deck, text: built, line, onSaved, footer, autoSave }: { deck: Deck; text: string; line: number; onSaved?: () => void; autoSave?: boolean; footer?: (state: { dirty: boolean; ok: boolean; save: () => void; text?: string }) => ReactNode }) {
  const path = 'geo-quest/' + deck.file.replace(/^\.\.\//, '');
  const lines = useMemo(() => built.split('\n'), [built]);
  const [start, end] = useMemo(() => cardBlock(built, line), [built, line]);
  const original = lines.slice(start, end).join('\n');
  const pending = pendingText(path, original);
  const [text, setText] = useState(pending?.newText ?? original);
  const [panel, setPanel] = useState<null | 'commons'>(null);
  const [commons, setCommons] = useState({ link: '', caption: '' });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const fileIn = useRef<HTMLInputElement>(null);
  useEffect(() => { setText(pendingText(path, original)?.newText ?? original); setPanel(null); setErr(null); }, [path, original]);

  // The cards this block makes now, read the way the app reads them (with the heading they sit under).
  const parsed = useMemo(() => {
    const next = [...lines.slice(0, start), ...text.split('\n'), ...lines.slice(end)].join('\n');
    const n = text.split('\n').length, d = parseDeck(deck.file, next);
    const mine = d.cards.filter(c => (c.card.line ?? 0) >= start + 1 && (c.card.line ?? 0) <= start + n);
    const before = deck.cards.filter(c => (c.card.line ?? 0) >= start + 1 && (c.card.line ?? 0) <= end);
    return { mine, kept: before.filter(b => mine.some(m => m.id === b.id)).length, before: before.length };
  }, [lines, start, end, text, deck]);
  const bad = text.split('\n').map((l, i) => ({ l, i })).filter(x => x.l.trim().startsWith('![') && !pictureLineOk(x.l));
  const dirty = text !== original;
  const ok = parsed.mine.length > 0 && !bad.length;

  // Put a line after the card's bullet line (or after its last line), keeping what's attached to it in order.
  const addLine = (l: string) => setText(t => t.replace(/\n*$/, '') + '\n' + l);
  const wrap = () => {
    const el = area.current; if (!el) return;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    if (a === b) { setErr('Select the words to hide first, then press Blank.'); return; }
    const sel = text.slice(a, b);
    setText(text.slice(0, a) + `{{${sel}|what?}}` + text.slice(b)); setErr(null);
    setTimeout(() => { el.focus(); const at = a + sel.length + 3; el.setSelectionRange(at, at + 5); }, 0); // "what?" selected, to retype
  };
  const upload = async (f: Blob | null, name = 'picture') => {
    if (!f) return;
    setBusy(true); setErr(null);
    try { const url = addUpload(name, await shrinkImage(f)); addLine(`![${name === 'picture' ? 'Caption' : name.replace(/\.[a-z]+$/i, '')}](${url})`); }
    catch (e) { setErr((e as Error).message || 'That picture could not be read.'); } finally { setBusy(false); }
  };
  const insert = (id: string) => {
    setErr(null);
    if (id === 'commons') return setPanel(panel === 'commons' ? null : 'commons');
    if (id === 'upload') return fileIn.current?.click();
    if (id === 'blank') return wrap();
    if (id === 'native') return addLine('native: Name in its own script (Language)');
    if (id === 'note') return addLine('> ');
    if (id === 'species') return addLine('species: Genus species');
    if (id === 'source') return addLine('source: https://');
  };
  const addCommons = () => {
    const f = commonsFile(commons.link);
    if (!f) { setErr('That doesn\'t look like a Commons picture. Paste the link of its page on commons.wikimedia.org, or its file name ending in .jpg / .png.'); return; }
    addLine(`![${commons.caption.trim() || f.replace(/\.[a-z]+$/i, '')}](commons:${f})`);
    setCommons({ link: '', caption: '' }); setPanel(null); setErr(null);
  };
  // Pasting a Commons link on its own line makes it a picture line; pasting a picture uploads it.
  const onPaste = (e: React.ClipboardEvent) => {
    const img = firstImage(e.clipboardData);
    if (img) { e.preventDefault(); upload(img, 'pasted picture'); return; }
    const s = e.clipboardData.getData('text'), f = !s.includes('\n') && /^https?:\/\//.test(s.trim()) ? commonsFile(s) : null;
    if (f) { e.preventDefault(); addLine(`![${f.replace(/\.[a-z]+$/i, '')}](commons:${f})`); }
  };
  const setWidth = (w: number | null) => setText(t => t.split('\n').map(l => {
    const m = PIC_LINE.exec(l.trim()); if (!m) return l;
    const cap = m[1].replace(/\s*\|\s*\d+$/, '');
    return `![${cap}${w ? `|${w}` : ''}](${m[2]})`;
  }).join('\n'));
  // Browse keeps a change when you move on to another card (as Anki does), so nothing is lost by clicking away.
  const leave = useRef<() => void>(() => {});
  leave.current = () => { if (autoSave && !deck.device && ok && text !== (pendingText(path, original)?.newText ?? original)) save(); };
  useEffect(() => () => leave.current(), [path, original]);
  // The box grows with what's in it (up to about 16 lines), so a long card is seen whole.
  useEffect(() => { const el = area.current; if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 360) + 'px'; } }, [text]);
  const save = () => {
    if (deck.device) return; // device decks are saved by the caller (straight to this device)
    try { putText({ path, oldText: original, newText: text, where: [deck.title, parsed.mine[0]?.card.context].filter(Boolean).join(' › '), card: parsed.mine[0]?.id }); onSaved?.(); }
    catch (e) { setErr((e as Error).message); }
  };

  return (
    <div className="card-editor" onDragOver={e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={e => { const f = firstImage(e.dataTransfer); if (f) { e.preventDefault(); upload(f, f.name); } }}>
      <div className="insert-bar" role="toolbar" aria-label="Insert">
        {INSERTS.map(b => <button key={b.id} className={'btn small ghost' + (panel === b.id ? ' on' : '')} title={b.tip} onClick={() => insert(b.id)} disabled={busy}><Icon name={b.icon} size={14} /> {b.label}</button>)}
        <input ref={fileIn} type="file" accept="image/*" hidden onChange={e => { upload(e.target.files?.[0] ?? null, e.target.files?.[0]?.name); e.target.value = ''; }} />
      </div>
      {panel === 'commons' && <div className="insert-panel">
        <input placeholder="Paste the Commons link or file name" value={commons.link} onChange={e => setCommons({ ...commons, link: e.target.value })} autoFocus onKeyDown={e => e.key === 'Enter' && addCommons()} />
        <input placeholder="Caption (what it shows)" value={commons.caption} onChange={e => setCommons({ ...commons, caption: e.target.value })} onKeyDown={e => e.key === 'Enter' && addCommons()} />
        <div className="row"><button className="btn small primary" onClick={addCommons}>Add picture</button><span className="muted small">It goes right after the card, so it's this card's own picture.</span></div>
      </div>}
      <textarea ref={area} className="edit-text" value={text} onChange={e => setText(e.target.value)} onPaste={onPaste} rows={Math.min(14, Math.max(3, text.split('\n').length + 1))} spellCheck />
      {bad.map(({ l, i }) => {
        const fix = repairPictureLine(l);
        return <p key={i} className="edit-effect warn">Line {i + 1} is a picture the app can't read. It should look like <code>![caption](commons:File name.jpg)</code>.
          {fix && <> <button className="btn small" onClick={() => setText(t => t.split('\n').map((x, j) => (j === i ? fix : x)).join('\n'))}>Fix it</button></>}</p>;
      })}
      {err && <p className="token-err">{err}</p>}
      {busy && <p className="muted small">Shrinking the picture…</p>}
      <p className={'edit-effect' + (!parsed.mine.length || (dirty && parsed.kept < parsed.before) ? ' warn' : '')}>
        {!parsed.mine.length ? 'This no longer makes a card. Check the format (a line starting with "- ", blanks in {{double braces}}).'
          : !dirty ? 'Fixing an answer or adding a picture keeps your progress. Rewording the question makes it a new card.'
          : parsed.kept === parsed.before ? `Keeps your progress${parsed.mine.length > parsed.before ? `, and adds ${parsed.mine.length - parsed.before} card${parsed.mine.length - parsed.before > 1 ? 's' : ''}` : ''}.`
          : 'The question\'s wording changed, so this becomes a new card (progress on the old wording is set aside).'}
      </p>
      <div className="pv">
        <small className="muted">Preview{parsed.mine.some(c => c.card.picture) ? ' · drag a picture\'s corner to resize it' : ''}</small>
        {parsed.mine.map(c => <CardPreview key={c.id} card={c.card} onWidth={c.card.picture ? setWidth : undefined} />)}
      </div>
      {footer?.({ dirty: dirty || !!pending, ok, save, text })}
      {pending && <p className="muted small"><Icon name="save" size={13} /> In My changes, not sent yet.</p>}
    </div>
  );
}

// ── Collection entries ───────────────────────────────────────────────────────────────────────────────────────────

type Field = { k: string; label: string; hint?: string; list?: boolean; num?: boolean };
/** Which facts make sense for which kind of entry (and are fields of data/collection-fixes.json). */
function fieldsFor(c: Place): Field[] {
  const name: Field = { k: 'name', label: 'Name' }, image: Field = { k: 'image', label: 'Picture', hint: 'a Commons link or file name' };
  if (c.person || c.taxon) return [name, image];
  if (c.music) return [name];
  return [name, image, { k: 'artists', label: c.building ? 'Architect(s)' : c.book ? 'Author(s)' : 'Artist(s)', hint: 'separate with commas', list: true },
    { k: 'culture', label: 'Culture', hint: 'when no one is named: reads after "made by the…"' }, { k: 'year', label: 'Year', hint: 'negative for BC', num: true },
    ...(c.book ? [] : [{ k: 'museum', label: c.building ? 'Site' : 'Museum' }, { k: 'city', label: 'City' }])];
}

export function FactsEditor({ place, where, onSaved, footer, autoSave }: { place: Place; where: string; onSaved?: () => void; autoSave?: boolean; footer?: (state: { dirty: boolean; ok: boolean; save: () => void }) => ReactNode }) {
  const qid = place.qid ?? place.id; // collection entries are keyed by their Wikidata id
  const fields = fieldsFor(place);
  // Today's values as the card shows them (the museum without the "the" and city the app adds).
  const now: Record<string, unknown> = { name: place.name, image: place.image ?? (place.imageUrl ?? null), artists: place.artists ?? [], culture: place.culture ?? null, year: place.year ?? null,
    museum: place.museum?.replace(/^the /, '').split(', ')[0] ?? null, city: place.museum?.split(', ')[1] ?? null };
  const pend = pendingFact(qid);
  const show = (k: string, v: unknown) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v));
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(f => [f.k, show(f.k, pend?.patch[f.k] ?? (f.k === 'image' && pend?.patch.imageUrl ? pend.patch.imageUrl : now[f.k]))])));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileIn = useRef<HTMLInputElement>(null);
  const patch = useMemo(() => {
    const p: Record<string, unknown> = {};
    for (const f of fields) {
      const v = vals[f.k].trim();
      if (v === show(f.k, now[f.k])) continue;
      if (f.k === 'image') {
        if (v.startsWith('uploads/') || /^https?:\/\//.test(v) && !commonsFile(v)) Object.assign(p, { image: null, imageUrl: v });
        else Object.assign(p, { image: commonsFile(v) ?? (v || null) });
      } else p[f.k] = f.list ? v.split(',').map(x => x.trim()).filter(Boolean) : f.num ? (v ? Number(v) : null) : v || null;
    }
    return p;
  }, [vals]); // eslint-disable-line react-hooks/exhaustive-deps
  const badPic = vals.image !== undefined && vals.image.trim() && !vals.image.startsWith('uploads/') && !commonsFile(vals.image) && !/^https?:\/\//.test(vals.image.trim());
  const badYear = fields.some(f => f.num && vals[f.k].trim() && isNaN(Number(vals[f.k])));
  const ok = !badPic && !badYear && !!vals.name?.trim();
  const save = () => {
    try { putFact({ qid, where, patch, before: Object.fromEntries(Object.keys(patch).map(k => [k, now[k] ?? null])) }); onSaved?.(); } catch (e) { setErr((e as Error).message); }
  };
  const leave = useRef<() => void>(() => {});
  leave.current = () => { if (autoSave && ok && JSON.stringify(patch) !== JSON.stringify(pendingFact(qid)?.patch ?? {})) save(); };
  useEffect(() => () => leave.current(), [qid]);
  const upload = async (f: Blob | null, name = 'picture') => {
    if (!f) return; setBusy(true); setErr(null);
    try { setVals(v => ({ ...v, image: '' })); const url = addUpload(name, await shrinkImage(f)); setVals(v => ({ ...v, image: url })); }
    catch (e) { setErr((e as Error).message || 'That picture could not be read.'); } finally { setBusy(false); }
  };
  const pic = vals.image?.trim(), file = pic && !pic.startsWith('uploads/') ? commonsFile(pic) : null;
  const maker = (vals.artists ?? '').trim() ? vals.artists : vals.culture ? `the ${vals.culture}` : makerOf(place);
  return (
    <div className="card-editor" onDragOver={e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={e => { const f = firstImage(e.dataTransfer); if (f && fields.some(x => x.k === 'image')) { e.preventDefault(); upload(f, f.name); } }}>
      <p className="muted small">These facts come from Wikidata. A fix here is kept in <code>data/collection-fixes.json</code> and wins over Wikidata from then on.</p>
      <div className="facts-form">
        {fields.map(f => <label key={f.k}><span>{f.label}{f.hint && <small className="muted"> · {f.hint}</small>}</span>
          <div className="row">
            <input value={vals[f.k]} inputMode={f.num ? 'numeric' : undefined} onChange={e => setVals({ ...vals, [f.k]: e.target.value })}
              onPaste={f.k === 'image' ? e => { const img = firstImage(e.clipboardData); if (img) { e.preventDefault(); upload(img, 'pasted picture'); } } : undefined} />
            {f.k === 'image' && <button className="btn small ghost" onClick={() => fileIn.current?.click()} title="A photo or screenshot of your own"><Icon name="plus" size={14} /> My picture</button>}
          </div></label>)}
        <input ref={fileIn} type="file" accept="image/*" hidden onChange={e => { upload(e.target.files?.[0] ?? null, e.target.files?.[0]?.name); e.target.value = ''; }} />
      </div>
      {badPic && <p className="edit-effect warn">That picture isn't a Commons link or file name (or a picture of your own).</p>}
      {badYear && <p className="edit-effect warn">The year should be a number (negative for BC).</p>}
      {err && <p className="token-err">{err}</p>}
      {busy && <p className="muted small">Shrinking the picture…</p>}
      <p className="edit-effect">Keeps your progress on these cards.</p>
      <div className="pv">
        <small className="muted">Preview</small>
        <div className="pv-card">
          <p className="pv-q"><b className="pv-blank">{vals.name || '?'}</b>{maker && !place.person && !place.taxon ? <> · by {maker}</> : null}{vals.year ? ` · ${vals.year}` : ''}</p>
          {(vals.museum || vals.city) && <p className="small muted">{[vals.museum, vals.city].filter(Boolean).join(', ')}</p>}
          {pic && <Picture file={file} url={file ? null : pic} caption={vals.name} single />}
        </div>
      </div>
      {footer?.({ dirty: Object.keys(patch).length > 0 || !!pend, ok, save })}
      {pend && <p className="muted small"><Icon name="save" size={13} /> In My changes, not sent yet.</p>}
    </div>
  );
}

// ── Everything else ──────────────────────────────────────────────────────────────────────────────────────────────

export function RequestEditor({ where, onSaved }: { where: string; onSaved?: () => void }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="card-editor">
      <p className="muted small">This card is built from Wikidata or the app's own data, so it can't be rewritten here. Say what's wrong or what you'd like (a better picture, a fact to fix), and it goes with your other changes into <code>data/fix-requests.md</code>, for Claude to do in the next session.</p>
      <textarea className="edit-text" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="What should change?" />
      {err && <p className="token-err">{err}</p>}
      <div className="row edit-actions"><button className="btn primary" disabled={!text.trim()} onClick={() => { try { putRequest(where, text.trim()); setText(''); onSaved?.(); } catch (e) { setErr((e as Error).message); } }}><Icon name="save" size={15} /> Add to My changes</button></div>
    </div>
  );
}
