// A lesson: the short read before a deck's cards, like a textbook section. What it is, why it exists, how it works, where
// it fits, what it's confused with, with flow diagrams to step through. Written in a deck's `:::lesson … :::` block in
// plain Markdown: ## and ### headings, paragraphs, - lists, > callouts, **bold**, *italic*, `code`, pictures, | tables |,
// ```flow, ```stack, ```org, ```form1040 (the 1040 line by line, components/Form1040.tsx) and code blocks.
import { Fragment, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CodeBlock, Rich } from './Code';
import { Flow } from './Flow';
import { Stack } from './Stack';
import { Org } from './Org';
import { Picture } from './Picture';
import { Graph } from './Graph';
import { Derive } from './Derive';
import { Form1040View } from './Form1040';
import { Gurbani } from './Gurbani';
import { GranthMap } from './Granth';
import { GharTaal, TaalTable } from './Taal';
import { Icon } from './Icons';
import { chapterName, objectiveName } from '../secplus';

/** *italic* inside a line: a single asterisk hugging a word on each side (`2 * 3`, `*.example.com` and math are left alone). */
const ITALIC = /(?<![\w*])\*(?=[^\s*])([^*]+?)(?<=[^\s*])\*(?![\w*])/g;
const italic = (s: string, key: number): ReactNode => {
  // Code spans and $math$ keep their asterisks: italics are only looked for between them.
  const pieces = s.split(/(`[^`]*`|\$[^$]*\$)/);
  return <Fragment key={key}>{pieces.map((piece, j) => {
    if (j % 2) return <Rich key={j} before={piece} />;
    const parts = piece.split(ITALIC);
    return <Fragment key={j}>{parts.map((t, k) => (k % 2 ? <i key={k}>{t}</i> : t ? <Rich key={k} before={t} /> : null))}</Fragment>;
  })}</Fragment>;
};
/** **bold**, *italic* and `code` inside a line. */
const inline = (s: string): ReactNode => s.split('**').map((part, i) => (i % 2 ? <b key={i}>{italic(part, i)}</b> : italic(part, i)));

export function LessonBody({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const lines = text.split('\n');
  let para: string[] = [], list: string[] = [];
  const flush = () => {
    if (para.length) { out.push(<p key={out.length}>{inline(para.join(' '))}</p>); para = []; }
    if (list.length) { out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); list = []; }
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (l.startsWith('```')) {
      flush();
      const lang = l.slice(3).trim() || 'text', body: string[] = [];
      while (++i < lines.length && !lines[i].trim().startsWith('```')) body.push(lines[i]);
      out.push(lang === 'flow' ? <Flow key={out.length} text={body.join('\n')} stepper /> : lang === 'stack' ? <Stack key={out.length} text={body.join('\n')} /> : lang === 'org' ? <Org key={out.length} text={body.join('\n')} /> : lang === 'graph' ? <Graph key={out.length} text={body.join('\n')} interactive /> : lang === 'derive' ? <Derive key={out.length} text={body.join('\n')} stepper /> : lang === 'form1040' ? <Form1040View key={out.length} start={body.join(' ')} /> : lang === 'gurbani' ? <Gurbani key={out.length} text={body.join('\n')} /> : lang === 'granth' ? <GranthMap key={out.length} highlight={/^highlight:\s*(.+)$/m.exec(body.join('\n'))?.[1]} /> : lang === 'taal' ? <TaalTable key={out.length} /> : <CodeBlock key={out.length} text={body.join('\n')} lang={lang} />);
      continue;
    }
    // A picture: ![caption](commons:File.svg), shown whole (a diagram), tap to enlarge. A full https:// address or one of
    // the app's own drawn figures (figures/…, in public/) is shown as it is.
    const img = /^!\[([^\]]*)\]\((commons:)?(.+)\)$/.exec(l);
    if (img) {
      flush();
      const own = !img[2] && /^(https?:\/\/|figures\/)/.test(img[3]);
      out.push(<div key={out.length} className="lesson-picture"><Picture {...(own ? { url: img[3] } : { file: img[3] })} caption={img[1]} single /></div>);
      continue;
    }
    const h = /^(#{2,3})\s+(.*)$/.exec(l);
    if (h) { flush(); out.push(h[1] === '##' ? <h2 key={out.length}>{inline(h[2])}</h2> : <h3 key={out.length}>{inline(h[2])}</h3>); continue; }
    // A table: | a | b | rows, the first is the header, a |---| row under it is skipped.
    if (l.startsWith('|')) {
      flush();
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        if (!cells.every(c => /^:?-+:?$/.test(c))) rows.push(cells);
      }
      i--;
      const [head, ...body] = rows;
      out.push(<div key={out.length} className="lesson-table"><table>
        <thead><tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
        <tbody>{body.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
      </table></div>);
      continue;
    }
    if (l.startsWith('> ')) { flush(); out.push(<aside key={out.length} className="lesson-callout"><Icon name="info" size={15} /> <span>{inline(l.slice(2))}</span></aside>); continue; }
    if (/^- /.test(l)) { if (para.length) { const p = para; para = []; out.push(<p key={out.length}>{inline(p.join(' '))}</p>); } list.push(l.slice(2)); continue; }
    if (!l) { flush(); continue; }
    if (list.length) flush();
    para.push(l);
  }
  flush();
  return <div className="lesson-body">{out}</div>;
}

const ANCHOR_LABEL: Record<string, string> = { granth: 'Granth', angs: 'Angs', raag: 'Raag', author: 'Author', form: 'Form', ghar: 'Ghar' };
/** A Gurbani deck's anchors: where it is (angs), the raag, who wrote it, its form, its ghar (with the taal it's sung in). */
function Anchors({ list }: { list: { key: string; value: string }[] }) {
  const ghar = Number(list.find(a => a.key === 'ghar')?.value);
  // The Dasam Granth numbers its pages, not angs: only the Guru Granth Sahib's pages are called angs.
  const dasam = list.some(a => a.key === 'granth' && /dasam/i.test(a.value));
  const label = (k: string) => (k === 'angs' && dasam ? 'Pages' : ANCHOR_LABEL[k] ?? k);
  return <div className="anchors">
    <dl>{list.map(a => <div key={a.key} className={a.key === 'granth' && dasam ? 'dasam' : ''}><dt>{label(a.key)}</dt><dd>{a.value}</dd></div>)}</dl>
    {ghar > 0 && <GharTaal ghar={ghar} />}
  </div>;
}

export function LessonReader({ title, text, secplus, anchors, onClose, onStudy }: { title: string; text: string; secplus?: { objectives: string[]; chapter: string | null }; anchors?: { key: string; value: string }[]; onClose: () => void; onStudy?: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return createPortal(
    <div className="lesson" role="dialog" aria-label={`Lesson: ${title}`}>
      <div className="lesson-inner">
        <button className="btn ghost close icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        <p className="muted small lesson-kicker">Lesson</p>
        <h1>{title}</h1>
        {secplus && <p className="lesson-tags">{secplus.objectives.map(o => <span key={o}>Objective {objectiveName(o)}</span>)}{secplus.chapter && <span>{chapterName(secplus.chapter)}</span>}</p>}
        {anchors?.length ? <Anchors list={anchors} /> : null}
        <LessonBody text={text} />
        <div className="lesson-end">
          {onStudy && <button className="btn primary" onClick={onStudy}><Icon name="play" /> Study these cards</button>}
          {secplus && <p className="muted small">Ready for exam-style practice? In your Study Lab: {[secplus.chapter && chapterName(secplus.chapter), ...secplus.objectives.map(o => `objective ${o}`)].filter(Boolean).join(' · ')}.</p>}
        </div>
      </div>
    </div>, document.body);
}
