// A quoted line of scripture in three lines: the Gurmukhi (with a speaker), the transliteration, the English; with
// where it is (granth, ang, bani). A line from the Dasam Granth is drawn in its own color and labelled as not part of
// the Guru Granth Sahib. The blank of a card (\u0000) can sit in the transliteration or the English.
import { type ReactNode } from 'react';
import { Rich } from './Code';
import { Say } from './Native';
import { parseGurbani, SGGS } from '../gurbani';

export function Gurbani({ text, blank }: { text: string; blank?: ReactNode }) {
  const g = parseGurbani(text);
  const dasam = g.granth !== SGGS;
  const show = (s: string) => { const [a, b] = s.split('\u0000'); return b === undefined ? <Rich before={a} /> : <Rich before={a} blank={blank} after={b} />; };
  return (
    <figure className={'gurbani' + (dasam ? ' dasam' : '')} onClick={e => e.stopPropagation()}>
      <figcaption>
        <b>{dasam ? 'Dasam Granth' : SGGS}</b>{g.ang && <span>{dasam ? 'page' : 'ang'} {g.ang}</span>}{g.bani && <span>{g.bani}</span>}
        {dasam && <em>Not part of the Guru Granth Sahib</em>}
      </figcaption>
      {g.verses.map((v, i) => (
        <div key={i} className="gb-verse">
          <p className="gb-gm" lang="pa"><bdi>{v.gurmukhi.replace(/ (?=॥)/g, '\u00a0')}</bdi><Say text={v.gurmukhi.replace(/[॥੦-੯;,]/g, ' ')} code="pa" label="A machine voice reads modern Punjabi (the device's Hindi voice if there is no clip yet), not Gurbani recitation: follow the transliteration" /><small className="gb-voice">machine voice, not Gurbani recitation</small></p>
          <p className="gb-roman">{show(v.roman)}</p>
          <p className="gb-en">{show(v.english)}</p>
        </div>
      ))}
    </figure>
  );
}
