import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { commonsUrl } from '../data';

export interface Art { file: string; title: string; aspect: number }

/** A painting shown whole in a small gallery frame (never cropped); tap it to see it large. */
export function Framed({ art, h }: { art: Art; h: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  return (
    <>
      <button type="button" className="art-frame" aria-label={`View the painting: ${art.title}`} title={art.title}
        style={{ width: `min(${Math.round(h * art.aspect)}px, 46%)`, aspectRatio: String(art.aspect) }} onClick={() => setOpen(true)}>
        <img src={commonsUrl(art.file, 600)} alt={art.title} loading="lazy" draggable={false} />
      </button>
      {open && createPortal(
        <div className="art-lightbox" role="dialog" aria-label={art.title} onClick={() => setOpen(false)}>
          <img src={commonsUrl(art.file, 1600)} alt={art.title} />
          <p>{art.title} · <a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(art.file.replace(/ /g, '_'))} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>Wikimedia Commons</a> · tap to close</p>
        </div>, document.body)}
    </>
  );
}

/** Section header: the whole painting in a frame beside the title, on a lightly tinted panel. */
export function ArtHeader({ art, color, h = 104, children }: { art: Art; color: string; h?: number; children: ReactNode }) {
  return (
    <div className="art-head" style={{ ['--ah' as string]: color }}>
      <Framed art={art} h={h} />
      <div className="art-text">{children}</div>
    </div>
  );
}
