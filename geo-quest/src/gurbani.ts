// A ```gurbani block: a quoted line of scripture, always in three lines (Gurmukhi, transliteration, English), with where
// it is. Shared by the card and lesson view (components/Gurbani.tsx), the audit and scripts/build-sggs.mjs's rules.
//
//   ```gurbani
//   ang: 1
//   bani: Japji Sahib, pauri 1
//   ਕਿਵ ਸਚਿਆਰਾ ਹੋਈਐ ਕਿਵ ਕੂੜੈ ਤੁਟੈ ਪਾਲਿ ॥
//   Kiv sachiārā hoīai kiv kūṛai tuṭai pāl.
//   How, then, does one become true, and how is the wall of falsehood torn down?
//   ```
//
// Several verses follow one another, three lines each. `granth: Dasam Granth` marks a line from the Dasam Granth (its
// pages are numbered by `ang:` too): it's drawn apart, labelled as not part of the Guru Granth Sahib.
export const GURMUKHI = /[਀-੿]/;
export const SGGS = 'Sri Guru Granth Sahib';
export interface Verse { gurmukhi: string; roman: string; english: string }
export interface Gurbani { granth: string; ang: number | null; bani: string | null; verses: Verse[]; errors: string[] }

export function parseGurbani(text: string): Gurbani {
  const g: Gurbani = { granth: SGGS, ang: null, bani: null, verses: [], errors: [] };
  let cur: string[] = [];
  for (const raw of text.split('\n')) {
    const l = raw.trim(); if (!l) continue;
    const kv = /^(ang|bani|granth):\s*(.+)$/i.exec(l);
    if (kv && !cur.length) {
      const k = kv[1].toLowerCase();
      if (k === 'ang') g.ang = Number(kv[2]) || null; else if (k === 'bani') g.bani = kv[2].trim(); else g.granth = kv[2].trim();
      continue;
    }
    cur.push(l);
    if (cur.length === 3) { const [gurmukhi, roman, english] = cur; g.verses.push({ gurmukhi, roman, english }); cur = []; }
  }
  if (cur.length) g.errors.push(`a verse needs three lines (Gurmukhi, transliteration, English); "${cur[0].slice(0, 40)}" has ${cur.length}`);
  if (!g.ang) g.errors.push('no "ang:" line');
  if (![SGGS, 'Dasam Granth'].includes(g.granth)) g.errors.push(`granth "${g.granth}" (write Sri Guru Granth Sahib or Dasam Granth)`);
  for (const v of g.verses) {
    if (!GURMUKHI.test(v.gurmukhi)) g.errors.push(`the first line of a verse must be Gurmukhi: "${v.gurmukhi.slice(0, 40)}"`);
    if (GURMUKHI.test(v.roman) || GURMUKHI.test(v.english)) g.errors.push(`Gurmukhi in the transliteration or English: "${v.gurmukhi.slice(0, 40)}"`);
    // The transliteration says every word: as many words as the Gurmukhi (ੴ is two: Ik Oaṅkār). Verse numbers (॥੧॥) and ॥
    // aren't words; a number standing on its own in a heading (ਮਹਲਾ ੧, ਘਰੁ ੨) is, written as a numeral.
    const gw = v.gurmukhi.replace(/॥[੦-੯]+॥/g, ' ').replace(/[॥।;,.…]/g, ' ').split(/\s+/).filter(Boolean).reduce((n, w) => n + (w === 'ੴ' ? 2 : 1), 0);
    const rw = v.roman.replace(/\{\{([^|}]*)(\|[^}]*)?\}\}/g, '$1').replace(/[;,.…!?“”"‘’]/g, ' ').split(/\s+/).filter(Boolean).length;
    if (gw !== rw) g.errors.push(`the transliteration has ${rw} words, the Gurmukhi ${gw}: "${v.gurmukhi.slice(0, 40)}"`);
  }
  return g;
}

/** The letters a line is compared by (as scripts/build-sggs.mjs): no vishraams, spaces, ॥ or verse numbers. */
export const squash = (s: string) => s.replace(/[;,.॥।\s੦-੯]/g, '').replace(/…/g, '');
