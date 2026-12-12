// A lab's milestone models, oldest to newest, with the card's own model lit: shown on the back of a model card so you see
// where it sits in the whole story (src/aimodels.ts). The other models stay quiet but readable.
import { aiLab, aiModel } from '../aimodels';

const monthName = (d: string) => new Date(d + '-15T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export function ModelLineup({ lab, model }: { lab: string; model: string }) {
  const l = aiLab(lab);
  if (!l) return null;
  const mine = aiModel(l, model);
  const now = l.frontier ?? l.models[l.models.length - 1].name;
  return (
    <div className="lineup" aria-label={`${l.name}: where ${model} sits among its models`} style={{ ['--lab' as string]: l.color }} onClick={e => e.stopPropagation()}>
      <p className="lineup-head"><b>{l.name}</b> · milestone models</p>
      <ol>
        {l.models.map(m => (
          <li key={m.name} className={m === mine ? 'me' : ''}>
            <span className="lu-date">{monthName(m.date)}</span>
            <span className="lu-dot" />
            <span className="lu-text">
              <b>{m.name}</b>{m.name === now && <em className="lu-now">frontier</em>}
              <small>{m.new}{m.reported ? ' (press reports)' : ''}</small>
            </span>
          </li>
        ))}
      </ol>
      <p className="lineup-asof">Checked {l.asOf}. Newer models: the weekly briefing suggests them.</p>
    </div>
  );
}
