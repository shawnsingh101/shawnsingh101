// "Change photo" in a skill-tree pop-up: paste a Wikimedia Commons link or upload a picture, then move it left, right, up and
// down and make it bigger or smaller until it sits right in the circle. Saved on this device (src/nodePhotos.ts).
import { useRef, useState } from 'react';
import { commonsName, shrink } from './Cover';
import { frame, photoUrl, savePhoto, useNodePhoto, useRatio, type NodePhoto } from '../nodePhotos';

const S = 150;
export function PhotoEditor({ id, label, onClose }: { id: string; label: string; onClose: () => void }) {
  const saved = useNodePhoto(id);
  const [link, setLink] = useState(''), [err, setErr] = useState('');
  const src = saved ? photoUrl(saved, 600) : '', ratio = useRatio(src);
  const drag = useRef<{ x: number; y: number; p: NodePhoto } | null>(null);
  const set = (p: Partial<NodePhoto>) => { if (saved && !savePhoto(id, { ...saved, ...p })) setErr('Not enough room to save that picture.'); };
  const start = (p: NodePhoto) => { setErr(''); if (!savePhoto(id, p)) setErr('Not enough room to save that picture.'); };
  const useLink = () => { const f = commonsName(link); if (!f) { setErr('Paste the address of a Wikimedia Commons file page (it has “File:” in it), or the file name.'); return; } setLink(''); start({ file: f, x: 0.5, y: 0.3, zoom: 1 }); };
  const upload = async (f?: File) => { if (!f) return; try { start({ data: await shrink(f, 700), x: 0.5, y: 0.3, zoom: 1 }); } catch (e) { setErr((e as Error).message); } };
  const f = saved && ratio ? frame(saved, ratio, S) : null;
  // Drag the picture itself: moving it right shows more of its left side.
  const down = (e: React.PointerEvent) => { if (!saved || !f) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, p: saved }; };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || !f) return;
    const ox = f.w - S, oy = f.h - S, clamp = (v: number) => Math.max(0, Math.min(1, v));
    set({ x: ox > 0 ? clamp(d.p.x - (e.clientX - d.x) / ox) : d.p.x, y: oy > 0 ? clamp(d.p.y - (e.clientY - d.y) / oy) : d.p.y });
  };
  return (
    <div className="photo-editor">
      <b>Photo for {label}</b>
      {saved && <div className="pe-circle" style={{ width: S, height: S }} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} title="Drag the picture to move it">
        {f && <img src={src} alt="" draggable={false} style={{ left: f.x, top: f.y, width: f.w, height: f.h }} />}
      </div>}
      {saved && <div className="pe-sliders">
        <label>Left / right<input type="range" min={0} max={1} step={0.01} value={saved.x} onChange={e => set({ x: +e.target.value })} /></label>
        <label>Up / down<input type="range" min={0} max={1} step={0.01} value={saved.y} onChange={e => set({ y: +e.target.value })} /></label>
        <label>Size<input type="range" min={1} max={4} step={0.02} value={saved.zoom} onChange={e => set({ zoom: +e.target.value })} /></label>
      </div>}
      <div className="cover-row"><input value={link} onChange={e => setLink(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') useLink(); }} placeholder="Wikimedia Commons link…" aria-label="Wikimedia Commons link" /><button className="btn small primary" onClick={useLink}>Use</button></div>
      <div className="cover-row">
        <label className="btn small">Upload a photo<input type="file" accept="image/*" hidden onChange={e => { upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {saved && <button className="btn small ghost" onClick={() => savePhoto(id, undefined)}>Remove my photo</button>}
        <button className="btn small" onClick={onClose}>Done</button>
      </div>
      {err && <p className="small" style={{ color: 'var(--bad, #b3261e)' }}>{err}</p>}
    </div>
  );
}

/** The saved photo as a round picture in a page (the pop-up's header). */
export function MyPhoto({ p, size, className }: { p: NodePhoto; size: number; className?: string }) {
  const src = photoUrl(p, 400), ratio = useRatio(src), f = ratio ? frame(p, ratio, size) : null;
  return <span className={'pe-circle ' + (className ?? '')} style={{ width: size, height: size, cursor: 'default' }}>{f && <img src={src} alt="" draggable={false} style={{ left: f.x, top: f.y, width: f.w, height: f.h }} />}</span>;
}

/** The saved photo inside a circle of radius r in the tree's SVG (clipped by the clip path named `clip`). */
export function SvgPhoto({ p, r, clip }: { p: NodePhoto; r: number; clip: string }) {
  const src = photoUrl(p, 200), ratio = useRatio(src); if (!ratio) return null;
  const f = frame(p, ratio, 2 * r);
  return <image href={src} x={-r + f.x} y={-r + f.y} width={f.w} height={f.h} preserveAspectRatio="none" clipPath={`url(#${clip})`} />;
}
