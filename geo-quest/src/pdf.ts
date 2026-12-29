// A small PDF maker for simple report pages. The browser draws each page on a canvas, which gets Hindi letter shaping
// right (PDF libraries don't), and each page goes into the PDF as a picture: no dependency, but no selectable text.
const PAGE_W = 612, PAGE_H = 792, SCALE = 2.5, MARGIN = 40, WIDTH = PAGE_W - MARGIN * 2; // US Letter, in points

interface Style { size: number; bold?: boolean; color?: string; before?: number; after?: number }
const STYLES: Record<string, Style> = {
  h1: { size: 20, bold: true, after: 4 }, h2: { size: 14, bold: true, before: 14, after: 4 }, h3: { size: 12, bold: true, before: 8, after: 2 },
  h4: { size: 11, bold: true, before: 4 }, p: { size: 10.5, after: 3 }, li: { size: 10.5 }, td: { size: 10 }, th: { size: 9, bold: true },
};

/** Lay out the headings, paragraphs, list items and table rows of an HTML page onto page canvases. */
function draw(root: HTMLElement) {
  const pages: HTMLCanvasElement[] = [];
  let ctx!: CanvasRenderingContext2D, y = 0;
  const newPage = () => {
    const c = document.createElement('canvas'); c.width = PAGE_W * SCALE; c.height = PAGE_H * SCALE; pages.push(c);
    ctx = c.getContext('2d')!; ctx.scale(SCALE, SCALE); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE_W, PAGE_H); ctx.textBaseline = 'middle'; y = MARGIN;
  };
  const font = (s: Style) => { ctx.font = `${s.bold ? 700 : 400} ${s.size}px system-ui, "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif`; };
  const wrap = (text: string, width: number) => text.split('\n').flatMap(para => {
    const lines: string[] = []; let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    }
    return line ? [...lines, line] : lines;
  });
  /** The text of an element, with <br> as a line break. */
  const textOf = (el: Node): string => el.nodeName === 'BR' ? '\n' : el.nodeName === 'SMALL' ? `· ${el.textContent}` : el.nodeType === 3 ? el.textContent!.replace(/\s+/g, ' ') : [...el.childNodes].map(textOf).join('');
  /** One row of side-by-side blocks, kept whole on one page. */
  const row = (cells: { text: string; x: number; width: number; style: Style }[], rule = false, before = 0, after = 0) => {
    const laid = cells.map(c => { font(c.style); return { ...c, lines: wrap(c.text, c.width) }; });
    const lineH = (s: Style) => s.size * 1.55;
    const height = Math.max(...laid.map(c => c.lines.length * lineH(c.style)));
    if (y + before + height > PAGE_H - MARGIN) newPage(); else y += before;
    for (const c of laid) { font(c.style); ctx.fillStyle = c.style.color ?? '#111'; c.lines.forEach((l, i) => ctx.fillText(l, c.x, y + lineH(c.style) * (i + 0.5))); }
    y += height + after;
    if (rule) { ctx.fillStyle = '#ddd'; ctx.fillRect(MARGIN, y + 1, WIDTH, 0.6); y += 4; }
  };

  newPage();
  for (const el of root.querySelectorAll<HTMLElement>('h1,h2,h3,h4,p,li,tr')) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'tr') {
      const cells = [...el.children] as HTMLElement[];
      const shares = cells.length === 4 ? [0.16, 0.16, 0.24, 0.44] : cells.length === 2 ? [0.28, 0.72] : cells.map(() => 1 / cells.length);
      let x = MARGIN;
      row(cells.map((c, i) => { const cell = { text: textOf(c), x, width: shares[i] * WIDTH - 8, style: c.tagName === 'TH' ? STYLES.th : STYLES.td }; x += shares[i] * WIDTH; return cell; }), true);
      continue;
    }
    const s = { ...STYLES[tag], ...(el.classList.contains('en') ? { color: '#666' } : {}) };
    // a heading moves to the next page when there is no room for something under it
    if (/^h[234]$/.test(tag) && y > PAGE_H - MARGIN - 70) newPage();
    const indent = tag === 'li' ? 12 : 0;
    row([{ text: (tag === 'li' ? '• ' : '') + textOf(el), x: MARGIN + indent, width: WIDTH - indent, style: s }], tag === 'h2', s.before, s.after);
  }
  return pages;
}

/** The HTML page as a PDF file. */
export async function htmlToPdf(html: string): Promise<Blob> {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  await document.fonts?.ready;
  const pages = draw(body);
  const enc = new TextEncoder(), parts: Uint8Array[] = [], offsets: number[] = [];
  let length = 0;
  const put = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); length += b.length; };
  const object = (n: number, dict: string, stream?: Uint8Array) => {
    offsets[n] = length; put(`${n} 0 obj\n${dict}\n`);
    if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); }
    put('endobj\n');
  };
  put('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach((canvas, i) => {
    const n = 3 + i * 3;
    const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.85).split(',')[1]), c => c.charCodeAt(0));
    const content = enc.encode(`q ${PAGE_W} 0 0 ${PAGE_H} 0 0 cm /P Do Q`);
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /P ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
    object(n + 1, `<< /Length ${content.length} >>`, content);
    object(n + 2, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  });
  const xref = length, count = offsets.length;
  put(`xref\n0 ${count}\n0000000000 65535 f \n${offsets.slice(1).map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}
