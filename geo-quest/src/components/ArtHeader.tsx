import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { commonsUrl } from '../data';

export interface Art { file: string; title: string; aspect: number }

/** A painting shown whole (never cropped) at the width of its box; tap it to see it large. */
export function Plate({ art }: { art: Art }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);
  return (
    <>
      <button type="button" className="art-plate" aria-label={`View the painting: ${art.title}`} title={art.title}
        style={{ aspectRatio: String(art.aspect) }} onClick={() => setOpen(true)}>
        <img src={commonsUrl(art.file, 500)} alt={art.title} loading="lazy" draggable={false} />
      </button>
      {open && createPortal(
        <div className="art-lightbox" role="dialog" aria-label={art.title} onClick={() => setOpen(false)}>
          <img src={commonsUrl(art.file, 1600)} alt={art.title} />
          <p>{art.title} · <a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(art.file.replace(/ /g, '_'))} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>Wikimedia Commons</a> · tap to close</p>
        </div>, document.body)}
    </>
  );
}
