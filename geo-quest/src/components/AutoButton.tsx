// "Autoplay · 24 min": starts the cards running on their own, and says how long they'd take at your speed.
import { useMemo } from 'react';
import { autoCards, playable, shortDuration, totalSeconds } from '../autoplay';
import { useProgress } from '../srs';
import type { CardRef } from '../cards';
import type { Dataset } from '../types';
import { Icon } from './Icons';

export function AutoButton({ ds, nodes, cards, onStart, className = 'btn small' }: { ds: Dataset; nodes?: string[]; cards?: CardRef[]; onStart: () => void; className?: string }) {
  const p = useProgress(), s = p.settings;
  const key = (nodes ?? []).join('|') + '#' + (cards?.length ?? '');
  const refs = useMemo(() => (cards ? playable(p, cards, false) : autoCards(ds, p, nodes, false)), [ds, key, s.kindsOff, s.mapMode, p.active.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!refs.length) return null;
  const secs = totalSeconds(refs, s);
  return (
    <button className={className} onClick={onStart} title={`Plays ${refs.length} card${refs.length === 1 ? '' : 's'} on their own, about ${shortDuration(secs)} at your speed. Nothing is graded unless you press a button.`}>
      <Icon name="play" size={15} /> Autoplay <span className="auto-eta">{shortDuration(secs)}</span>
    </button>
  );
}
