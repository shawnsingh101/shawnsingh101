// A thinker's portrait from their Wikipedia article (cached by wikiThumb), or their initials until it arrives or if none exists.
import { useEffect, useState } from 'react';
import { wikiThumb } from '../data';
import { Icon, type IconName } from './Icons';

export function useThinkerPhoto(wiki: string, delay = 0) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { if (!wiki) return; let live = true; const t = setTimeout(() => wikiThumb(wiki.replace(/ /g, '_')).then(u => { if (live && u) setSrc(u); }), delay); return () => { live = false; clearTimeout(t); }; }, [wiki, delay]);
  return src;
}
export const initialsOf = (name: string) => name.split(/[ ,]+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('');

/** A round photo for a row or a card. */
export function ThinkerPhoto({ wiki, name, size, className, icon }: { wiki: string; name: string; size: number; className?: string; icon?: IconName }) {
  const src = useThinkerPhoto(wiki);
  return src
    ? <img className={'thinker-photo ' + (className ?? '')} src={src} alt={name} width={size} height={size} loading="lazy" />
    : <span className={'thinker-photo initials ' + (className ?? '')} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-label={name}>{!wiki && icon ? <Icon name={icon} size={size * 0.45} /> : initialsOf(name)}</span>;
}
