// A one-file report for a Hindi tutor: the grammar being studied, the words being learned, the words to take on this
// week to keep pace, and the words already learned. Downloaded as a PDF (built as simple HTML, then drawn by pdf.ts). No name is in it.
import { htmlToPdf } from './pdf';
import { QUESTIONS } from './hindiImmersion';
import { LESSON_HI, SECTION_HI } from './hindiReportHi';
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
export type ReportLang = 'en' | 'hi';
const PART_HI = { conversation: 'बातचीत', statement: 'काम के विषय पर बोलना', interview: 'साक्षात्कार', random: 'किसी भी विषय पर बोलना' };

// Everything the page says, so the Hindi one has no English in it.
const TEXT = {
  en: {
    title: 'Hindi study report', forTutor: 'For the tutor: please practice speaking with the grammar and words below, starting with what is in progress.',
    summary: (learned: number, current: number, next: number, by: string) => `<b>${learned}</b> ${learned === 1 ? 'word' : 'words'} learned, <b>${current}</b> in progress, <b>${next}</b> more to take on by ${by}.`,
    working: 'Grammar being studied', coming: 'Grammar coming up this week', done: 'Grammar learned', current: 'Words being learned now', next: 'Words to learn this week to keep pace', learned: 'Words learned so far',
    short: (n: number) => `The course has no words left for ${n} more of this week’s goal.`, questions: 'Questions to practice aloud', spoken: 'Recent speaking practice', none: 'None yet.',
    head: ['Hindi', 'Sounds like', 'Meaning', 'Example'], note: 'The Hindi in this app has not been checked by a speaker. Corrections are welcome.',
  },
  hi: {
    title: 'हिंदी अध्ययन रिपोर्ट', forTutor: 'शिक्षक के लिए: कृपया नीचे दिए व्याकरण और शब्दों से बोलने का अभ्यास कराइए। जो अभी सीखा जा रहा है, उससे शुरू कीजिए।',
    summary: (learned: number, current: number, next: number, by: string) => `सीखे हुए शब्द: <b>${learned}</b>। अभी सीखे जा रहे: <b>${current}</b>। ${by} तक और सीखने हैं: <b>${next}</b>।`,
    working: 'अभी पढ़ा जा रहा व्याकरण', coming: 'इस हफ़्ते का नया व्याकरण', done: 'सीखा हुआ व्याकरण', current: 'अभी सीखे जा रहे शब्द', next: 'इस हफ़्ते सीखने वाले शब्द', learned: 'अब तक सीखे हुए शब्द',
    short: (n: number) => `इस हफ़्ते के लक्ष्य के ${n} शब्द पाठ्यक्रम में बाक़ी नहीं हैं।`, questions: 'ज़ोर से बोलकर जवाब देने के सवाल', spoken: 'हाल का बोलने का अभ्यास', none: 'अभी कोई नहीं।',
    head: ['शब्द', 'उदाहरण'], note: 'इस ऐप की हिंदी किसी जानकार ने अभी जाँची नहीं है। कृपया गलतियाँ बताइए।',
  },
};

function concept(d: Deck, lang: ReportLang) {
  const hi = lang === 'hi' ? LESSON_HI[d.title] : undefined;
  if (lang === 'hi' && !hi) return ''; // no Hindi explanation written yet: leave it out rather than show English
  const examples = d.cards.filter(c => c.card.pre.startsWith('Say in Hindi')).slice(0, 3)
    .map(c => `<li>${esc(c.card.native[0]?.name ?? '')}${hi ? '' : ` <span class="en">${esc(c.card.pre.replace(/^Say in Hindi:\s*/, '').trim())}</span>`}</li>`);
  const name = hi ? hi[0] : d.title.replace(/^Hindi /, '').replace(/^\w/, c => c.toUpperCase());
  const section = hi ? SECTION_HI[d.path[1] ?? ''] ?? '' : d.path[1] ?? '';
  return `<div class="concept"><h3>${esc(name)} <small>${esc(section)}</small></h3>${lessonHtml(hi ? hi[1] : d.lesson!)}${examples.length ? `<ul>${examples.join('')}</ul>` : ''}</div>`;
}

function table(words: Word[], lang: ReportLang) {
  const t = TEXT[lang];
  if (!words.length) return `<p class="en">${t.none}</p>`;
  const row = (w: Word) => {
    const [hindi, english] = w.examples[0] ?? ['', ''];
    return lang === 'hi' ? `<tr><td class="hi">${esc(w.word)}</td><td>${esc(hindi)}</td></tr>`
      : `<tr><td class="hi">${esc(w.word)}</td><td>${esc(w.roman)}</td><td>${esc(w.meaning)}</td><td>${esc(hindi)}<br><span class="en">${esc(english)}</span></td></tr>`;
  };
  return `<table><thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${words.map(row).join('')}</tbody></table>`;
}

/** `toGo`: words still to learn this week to keep pace. Words already in progress count toward it. */
export function reportHtml(p: Progress, words: Word[], toGo: number, weekEnds: string, lang: ReportLang) {
  const t = TEXT[lang];
  const date = (d: string) => lang === 'hi' ? new Date(d.slice(0, 10) + 'T12:00:00').toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : d.slice(0, 10);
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
  const block = (title: string, decks: Deck[]) => decks.length ? `<h2>${title}</h2>${decks.map(d => concept(d, lang)).join('')}` : '';
  const list = (title: string, ws: Word[], extra = '') => `<h2>${title} (${ws.length})</h2>${extra}${table(ws, lang)}`;

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t.title} ${today()}</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:24px auto;max-width:860px;padding:0 14px;color:#111;background:#fff;overflow-wrap:anywhere}body:lang(hi){font-size:17px;line-height:1.6}h1{font-size:1.5rem;margin:0}h2{border-bottom:2px solid #111;padding-bottom:3px;margin-top:28px}h3{margin:14px 0 4px}h3 small{font-weight:400;color:#666}h4{margin:8px 0 2px}p{margin:4px 0}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;text-align:left;vertical-align:top;padding:4px 6px}.hi{font-size:1.15rem}.en{color:#666}thead{display:table-header-group}tr,.concept{break-inside:avoid}table.rule{width:auto}@media screen and (max-width:560px){thead{display:none}table:not(.rule) tr{display:block;border-bottom:1px solid #ddd;padding:6px 0}table:not(.rule) td{display:block;border:0;padding:0}}</style></head><body>
<h1>${t.title}</h1>
<p>${date(today())}${lang === 'hi' ? '।' : '.'} ${t.summary(learned.length, current.length, next.length, date(weekEnds))}</p>
<p class="en">${t.forTutor}</p>
${block(t.working, working)}
${block(t.coming, coming)}
${list(t.current, current)}
${list(t.next, next, short > 0 ? `<p class="en">${t.short(short)}</p>` : '')}
${questions.length ? `<h2>${t.questions}</h2><ol>${questions.map(q => `<li>${esc(q[1])}${lang === 'en' ? `<br><span class="en">${esc(q[2])}</span>` : ''}</li>`).join('')}</ol>` : ''}
${list(t.learned, learned)}
${block(t.done, done)}
${spoken.length ? `<h2>${t.spoken}</h2><ul>${spoken.map(a => `<li>${esc(date(a.date))}: ${esc(lang === 'hi' ? PART_HI[a.part] : a.title)}</li>`).join('')}</ul>` : ''}
<p class="en">${t.note}</p>
</body></html>`;
}

export async function downloadReport(p: Progress, words: Word[], toGo: number, weekEnds: string, lang: ReportLang) {
  const pdf = await htmlToPdf(reportHtml(p, words, toGo, weekEnds, lang));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(pdf);
  a.download = `hindi-report-${lang === 'hi' ? 'hindi-only' : 'english'}-${today()}.pdf`; a.click();
}
