import { useEffect, useState } from 'react';
import { Say, speakNative, useVoice } from './Native';
import { Icon } from './Icons';

const NAMES: Record<string, string> = { hi: 'Hindi', ru: 'Russian', zh: 'Chinese' };

/** A listening card's spoken side: it plays by itself and on the button, and the words stay hidden until the flip. With no
 *  voice for the language the words are shown, and said so. "Show the words" covers a voice that stays silent. */
export function Listen({ text, code = 'hi', roman, revealed }: { text: string; code?: string; roman?: string; revealed: boolean }) {
  const voice = useVoice(code);
  const [shown, setShown] = useState(false);
  // Once, as the card arrives (the card is keyed by its id). The button is there for browsers that only speak on a tap.
  useEffect(() => { if (!revealed) speakNative(text, code); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const words = <p className="listen-words"><span className="native"><bdi lang={code}>{text}</bdi>{roman && <span className="py">{roman}</span>}{voice !== false && <Say text={text} code={code} />}</span></p>;
  if (revealed) return words;
  return (
    <div className="listen" onClick={e => e.stopPropagation()}>
      {voice === false ? <>
        <p className="listen-none" role="status">This device has no {NAMES[code] ?? code} voice, so here are the words to read instead.</p>
        {words}
      </> : <>
        <button className="btn big" onClick={() => speakNative(text, code)}><Icon name="sound" size={18} /> Play</button>
        {shown ? words : <button className="btn ghost small" onClick={() => setShown(true)}>I hear nothing, show the words</button>}
      </>}
    </div>
  );
}
