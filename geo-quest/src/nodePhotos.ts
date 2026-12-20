// A photo the owner chose for a bubble or tile of a skill tree (set from its pop-up: "Change photo"). Saved on this device
// only. It remembers which picture (a Commons file or an uploaded one), where it is framed (x and y, 0 to 1) and how
// far it is zoomed in (1 = just fills the circle).
import { useEffect, useState } from 'react';
import { commonsUrl } from './data';

export interface NodePhoto { file?: string; data?: string; x: number; y: number; zoom: number }
const KEY = 'geoquest:nodephotos', EVT = 'geoquest:nodephotos-changed';
const load = (): Record<string, NodePhoto> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };

export function savePhoto(id: string, p: NodePhoto | undefined): boolean {
  const all = load(); if (p) all[id] = p; else delete all[id];
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { return false; }
  window.dispatchEvent(new Event(EVT)); return true;
}
export const photoUrl = (p: NodePhoto, width = 400) => p.data ?? (p.file ? commonsUrl(p.file, width) : '');

/** The saved photo for a bubble (undefined if the owner never changed it), kept up to date as it is edited. */
export function useNodePhoto(id: string): NodePhoto | undefined {
  const [p, setP] = useState<NodePhoto | undefined>(() => load()[id]);
  useEffect(() => { const f = () => setP(load()[id]); f(); window.addEventListener(EVT, f); return () => window.removeEventListener(EVT, f); }, [id]);
  return p;
}

/** The picture's own shape (width over height), once loaded. */
export function useRatio(src: string): number | null {
  const [r, setR] = useState<number | null>(null);
  useEffect(() => { if (!src) { setR(null); return; } let live = true; const i = new Image(); i.onload = () => { if (live) setR(i.width / i.height); }; i.src = src; return () => { live = false; }; }, [src]);
  return r;
}

/** Where to draw the picture inside a square of side `s` so that it fills it, zoomed and moved as saved: x, y, width, height (from the square's top-left). */
export function frame(p: NodePhoto, ratio: number, s: number) {
  const h = (ratio >= 1 ? s : s / ratio) * p.zoom, w = h * ratio;
  return { x: -(w - s) * p.x, y: -(h - s) * p.y, w, h };
}
