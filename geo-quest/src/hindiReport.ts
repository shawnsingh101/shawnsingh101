// A one-file report for a Hindi tutor: the grammar being studied, the words being learned, the words to take on this
// week to keep pace, and the words already learned. Plain HTML, so it opens anywhere and prints. No name is in it.
import { QUESTIONS } from './hindiImmersion';
import { DECKS, type Deck } from './notes';
import { level, today, type Progress } from './srs';
import type { Word } from './vocab';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** The little markdown a Hindi lesson uses: ## headings, **bold**, lists, tables and paragraphs. */
function lessonHtml(text: string) {
  const bold = (l: string) => esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return text.split(/\n{2,}/).map(block => {
    const lines = block.split('\n');
    const head = lines[0]?.startsWith('## ') ? `<h4>${bold(lines.shift()!.slice(3))}</h4>` : '';
    if (!lines.length) return head;
    if (lines.every(l => l.startsWith('|'))) return head + `<table class="rule">${lines.filter(l => !/^[|\s:-]+$/.test(l))
      .map(l => `<tr>${l.replace(/^\||\|$/g, '').split('|').map(c => `<td>${bold(c.trim())}</td>`).join('')}</tr>`).join('')}</table>`;
    if (lines.every(l => l.startsWith('- '))) return head + `<ul>${lines.map(l => `<li>${bold(l.slice(2))}</li>`).join('')}</ul>`;
    return head + `<p>${lines.map(bold).join('<br>')}</p>`;
  }).join('');
}

const grammarDecks = () => DECKS.filter(d => d.subject === 'Languages' && d.path[0] === 'Hindi' && d.lesson);
const status = (p: Progress, d: Deck) => {
  const levels = d.cards.map(c => level(p, `${c.id}:note`));
  return levels.length && levels.every(l => l >= 2) ? 'learned' : levels.some(l => l > 0) ? 'working' : 'new';
};
function concept(d: Deck) {
  const examples = d.cards.filter(c => c.card.pre.startsWith('Say in Hindi')).slice(0, 3)
    .map(c => `<li>${esc(c.card.native[0]?.name ?? '')} <span class="en">${esc(c.card.pre.replace(/^Say in Hindi:\s*/, '').trim())}</span></li>`);
  return `<div class="concept"><h3>${esc(d.title.replace(/^Hindi /, '').replace(/^\w/, c => c.toUpperCase()))} <small>${esc(d.path[1] ?? '')}</small></h3>${lessonHtml(d.lesson!)}${examples.length ? `<ul>${examples.join('')}</ul>` : ''}</div>`;
}

function table(words: Word[]) {
  if (!words.length) return '<p class="en">None yet.</p>';
  return `<table><thead><tr><th>Hindi</th><th>Sounds like</th><th>Meaning</th><th>Example</th></tr></thead><tbody>${words.map(w =>
    `<tr><td class="hi">${esc(w.word)}</td><td>${esc(w.roman)}</td><td>${esc(w.meaning)}</td><td>${w.examples[0] ? `${esc(w.examples[0][0])}<br><span class="en">${esc(w.examples[0][1])}</span>` : ''}</td></tr>`).join('')}</tbody></table>`;
}

/** `toGo`: words still to learn this week to keep pace. Words already in progress count toward it. */
export function reportHtml(p: Progress, words: Word[], toGo: number, weekEnds: string) {
  const of = (w: Word) => { const levels = w.ids.map(id => level(p, id)); return levels.every(l => l >= 2) ? 'learned' : levels.some(l => l > 0) ? 'working' : 'new'; };
  const learned = words.filter(w => of(w) === 'learned'), current = words.filter(w => of(w) === 'working'), fresh = words.filter(w => of(w) === 'new');
  const needed = Math.max(0, Math.ceil(toGo)), next = fresh.slice(0, Math.max(0, needed - current.length)); // course order
  const short = needed - current.length - next.length;

  const grammar = grammarDecks(), working = grammar.filter(d => status(p, d) === 'working'), done = grammar.filter(d => status(p, d) === 'learned');
  const sections = new Set([...current, ...next].map(w => w.section));
  const coming = grammar.filter(d => status(p, d) === 'new' && sections.has(d.path[1] ?? ''));

  const focus = new Set([...current, ...next].map(w => w.word));
  const questions = QUESTIONS.filter(q => focus.has(q[0])).slice(0, 10);
  const spoken = (p.speaking ?? []).slice(-5).reverse();
  const block = (title: string, decks: Deck[]) => decks.length ? `<h2>${title}</h2>${decks.map(concept).join('')}` : '';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hindi study report ${today()}</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:24px auto;max-width:860px;padding:0 14px;color:#111;background:#fff}h1{font-size:1.5rem;margin:0}h2{border-bottom:2px solid #111;padding-bottom:3px;margin-top:28px}h3{margin:14px 0 4px}h3 small{font-weight:400;color:#666}h4{margin:8px 0 2px}p{margin:4px 0}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;text-align:left;vertical-align:top;padding:4px 6px}.hi{font-size:1.15rem}.en{color:#666}thead{display:table-header-group}tr,.concept{break-inside:avoid}table.rule{width:auto}body{overflow-wrap:anywhere}@media screen and (max-width:560px){thead{display:none}table:not(.rule) tr{display:block;border-bottom:1px solid #ddd;padding:6px 0}table:not(.rule) td{display:block;border:0;padding:0}}</style></head><body>
<h1>Hindi study report</h1>
<p>${today()}. <b>${learned.length}</b> ${learned.length === 1 ? 'word' : 'words'} learned, <b>${current.length}</b> in progress, <b>${next.length}</b> more to take on by ${esc(weekEnds)}.</p>
<p class="en">For the tutor: please practice speaking with the grammar and words below, starting with what is in progress.</p>
${block('Grammar being studied', working)}
${block('Grammar coming up this week', coming)}
<h2>Words being learned now (${current.length})</h2>${table(current)}
<h2>Words to learn this week to keep pace (${next.length})</h2>${short > 0 ? `<p class="en">The course has no words left for ${short} more of this week’s goal.</p>` : ''}${table(next)}
${questions.length ? `<h2>Questions to practice aloud</h2><ol>${questions.map(q => `<li>${esc(q[1])}<br><span class="en">${esc(q[2])}</span></li>`).join('')}</ol>` : ''}
<h2>Words learned so far (${learned.length})</h2>${table(learned)}
${block('Grammar learned', done)}
${spoken.length ? `<h2>Recent speaking practice</h2><ul>${spoken.map(a => `<li>${esc(a.date.slice(0, 10))}: ${esc(a.title)}</li>`).join('')}</ul>` : ''}
<p class="en">The Hindi in this app has not been checked by a speaker. Corrections are welcome.</p>
</body></html>`;
}

export function downloadReport(p: Progress, words: Word[], toGo: number, weekEnds: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([reportHtml(p, words, toGo, weekEnds)], { type: 'text/html;charset=utf-8' }));
  a.download = `hindi-report-${today()}.html`; a.click();
}
