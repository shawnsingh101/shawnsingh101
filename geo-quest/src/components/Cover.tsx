import { useEffect, useRef, useState, type ReactNode } from 'react';
import { commonsUrl } from '../data';
import { createPortal } from 'react-dom';
import type { Banner } from '../banners';

/** A Notion-style cover: a wide picture you can change (paste a Wikimedia Commons link, or upload a photo) and slide up or down. */
interface Saved { file?: string; data?: string; focus: number; h?: number }
const KEY = 'geoquest:covers';
const load = (): Record<string, Saved> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };

/** "https://commons.wikimedia.org/wiki/File:Foo_bar.jpg", "File:Foo.jpg" or "Foo.jpg" → "Foo bar.jpg". */
export function commonsName(input: string): string | null {
  const t = input.trim(); if (!t) return null;
  const m = t.match(/(?:\/wiki\/|^)File:([^?#]+)/i) ?? t.match(/Special:FilePath\/([^?#]+)/i);
  const raw = m ? m[1] : /\.(jpe?g|png|webp|gif|tiff?)$/i.test(t) && !/^https?:/i.test(t) ? t : null;
  if (!raw) return null;
  try { return decodeURIComponent(raw).replace(/_/g, ' '); } catch { return raw.replace(/_/g, ' '); }
}

/** Shrink an uploaded photo so it fits comfortably in localStorage. */
export function shrink(file: File, max = 1400): Promise<string> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('That file is not a picture.')); };
    img.src = url;
  });
}

export function Cover({ id, def, color, compact, bleed, onTap, children }: { id: string; def?: Banner; color: string; compact?: boolean; bleed?: boolean; onTap?: () => void; children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | undefined>(() => load()[id]);
  const [mode, setMode] = useState<'view' | 'menu' | 'move'>('view');
  const [link, setLink] = useState(''), [err, setErr] = useState('');
  const [ratio, setRatio] = useState(def?.aspect ?? 1.5);
  const box = useRef<HTMLDivElement>(null), drag = useRef<{ y: number; f: number } | null>(null);
  const store = (s: Saved | undefined) => { setSaved(s); const all = load(); if (s) all[id] = s; else delete all[id]; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { setErr('Not enough room to save that picture.'); } };
  const src = saved?.data ?? (saved?.file ? commonsUrl(saved.file, 1400) : def ? commonsUrl(def.file, 1400) : undefined);
  const focus = saved?.focus ?? def?.focus ?? 0.5;
  const hk = saved?.h ?? 1;   // this banner's height, as a multiple of the original (top banners only)
  const setHeight = (h: number) => store({ ...(saved ?? { focus }), h: Math.abs(h - 1) < 0.01 ? undefined : h });
  useEffect(() => { if (!src) return; const i = new Image(); i.onload = () => setRatio(i.width / i.height); i.src = src; }, [src]);
  const useLink = () => {
    const f = commonsName(link); if (!f) { setErr('Paste the address of a Wikimedia Commons file page (it has “File:” in it), or the file name.'); return; }
    setErr(''); setLink(''); store({ file: f, focus: 0.5 }); setMode('move');
  };
  const upload = async (f?: File) => { if (!f) return; try { store({ data: await shrink(f), focus: 0.5 }); setErr(''); setMode('move'); } catch (e) { setErr((e as Error).message); } };
  const down = (e: React.PointerEvent) => { if (mode !== 'move' || (e.target as HTMLElement).closest('button')) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { y: e.clientY, f: focus }; };
  const move = (e: React.PointerEvent) => {
    const d = drag.current, el = box.current; if (!d || !el) return;
    const k = el.getBoundingClientRect().height / el.clientHeight || 1; // the picture may sit inside a scaled SVG
    const over = el.clientWidth / ratio - el.clientHeight; if (over <= 0) return;
    store({ ...(saved ?? {}), file: saved?.file ?? (saved?.data ? undefined : def?.file), focus: Math.max(0, Math.min(1, d.f - (e.clientY - d.y) / k / over)) });
  };
  return (
    <div className={'cover-wrap' + (compact ? ' fill' : '') + (bleed ? ' bleed' : '')}>
      <div ref={box} className={'cover' + (compact ? ' compact' : '') + (src ? ' has-img' : '') + (mode === 'move' ? ' moving' : '')} style={{ ['--d' as string]: color, ['--hk' as string]: compact ? undefined : hk, backgroundImage: src ? `url("${src}")` : undefined, backgroundPosition: `center ${focus * 100}%` }}
        title={mode === 'move' ? 'Drag the picture up or down' : def?.title} onClick={e => { if (onTap && mode === 'view' && !(e.target as HTMLElement).closest('button')) onTap(); }} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <div className="cover-text">{children}</div>
        {mode === 'move'
          ? <><span className="cover-hint">Drag to reposition</span><button className="cover-btn solid" onClick={() => setMode('view')}>Done</button></>
          : <button className="cover-btn" onClick={() => setMode(mode === 'menu' ? 'view' : 'menu')} aria-label="Change cover">Change cover</button>}
      </div>
      {mode === 'menu' && createPortal(
        <div className="cover-back" onClick={() => setMode('view')}><div className="cover-menu" onClick={e => e.stopPropagation()}>
          <b>Change cover</b>
          <label className="small muted">Paste a Wikimedia Commons link</label>
          <div className="cover-row"><input value={link} onChange={e => setLink(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') useLink(); }} placeholder="https://commons.wikimedia.org/wiki/File:…" /><button className="btn small primary" onClick={useLink}>Use</button></div>
          <div className="cover-row">
            <label className="btn small">Upload a photo<input type="file" accept="image/*" hidden onChange={e => { upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
            {src && <button className="btn small" onClick={() => setMode('move')}>Reposition</button>}
            {saved && <button className="btn small ghost" onClick={() => { store(undefined); setMode('view'); }}>Reset</button>}
          </div>
          {!compact && <div className="cover-row" style={{ alignItems: 'center' }}><label className="small muted" htmlFor={'ch-' + id}>Banner height</label><input id={'ch-' + id} type="range" min="0.6" max="2.5" step="0.1" value={hk} onChange={e => setHeight(+e.target.value)} style={{ flex: 1 }} /><span className="small">{hk === 1 ? 'Original' : hk.toFixed(1) + '×'}</span>{hk !== 1 && <button className="btn small ghost" onClick={() => setHeight(1)}>Original</button>}</div>}
          {err && <p className="small" style={{ color: 'var(--bad, #b3261e)' }}>{err}</p>}
        </div></div>, document.body)}
    </div>
  );
}
