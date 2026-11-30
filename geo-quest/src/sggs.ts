// Sri Guru Granth Sahib: its map (which ang holds what), the well-known banis, the authors, and the ghar → taal table.
// The ang ranges and line counts come from data/sggs.json, built from the Shabad OS database by scripts/build-sggs.mjs;
// the names, the Gurmukhi and the groupings are written here. Used by the map of the Granth (components/Granth.tsx),
// `[granth: …]` cards and a deck's anchors (angs, raag, author, form, ghar).
import raw from '../data/sggs.json';

export type Part = 'before' | 'raag' | 'after';
export interface Section { n: number; key: string; name: string; gurmukhi: string; part: Part; from: number; to: number; lines: number; ghar: number[] }

// The database's sections in order (1–51), with the names used on cards. After the raags, the database lists the Bhatts'
// swayye one section per Guru they praise (43–47); the map draws them as one, Swayye of the Bhatts.
const NAMES: [string, string, Part][] = [
  ['Japji Sahib', 'ਜਪੁ', 'before'], ['So Dar', 'ਸੋ ਦਰੁ', 'before'], ['So Purakh', 'ਸੋ ਪੁਰਖੁ', 'before'], ['Sohila', 'ਸੋਹਿਲਾ', 'before'],
  ['Sri', 'ਸਿਰੀਰਾਗੁ', 'raag'], ['Majh', 'ਮਾਝ', 'raag'], ['Gauri', 'ਗਉੜੀ', 'raag'], ['Asa', 'ਆਸਾ', 'raag'], ['Gujri', 'ਗੂਜਰੀ', 'raag'],
  ['Devgandhari', 'ਦੇਵਗੰਧਾਰੀ', 'raag'], ['Bihagra', 'ਬਿਹਾਗੜਾ', 'raag'], ['Vadhans', 'ਵਡਹੰਸੁ', 'raag'], ['Sorath', 'ਸੋਰਠਿ', 'raag'],
  ['Dhanasri', 'ਧਨਾਸਰੀ', 'raag'], ['Jaitsri', 'ਜੈਤਸਰੀ', 'raag'], ['Todi', 'ਟੋਡੀ', 'raag'], ['Bairari', 'ਬੈਰਾੜੀ', 'raag'], ['Tilang', 'ਤਿਲੰਗ', 'raag'],
  ['Suhi', 'ਸੂਹੀ', 'raag'], ['Bilaval', 'ਬਿਲਾਵਲੁ', 'raag'], ['Gond', 'ਗੋਂਡ', 'raag'], ['Ramkali', 'ਰਾਮਕਲੀ', 'raag'], ['Nat Narayan', 'ਨਟ ਨਾਰਾਇਨ', 'raag'],
  ['Mali Gaura', 'ਮਾਲੀ ਗਉੜਾ', 'raag'], ['Maru', 'ਮਾਰੂ', 'raag'], ['Tukhari', 'ਤੁਖਾਰੀ', 'raag'], ['Kedara', 'ਕੇਦਾਰਾ', 'raag'], ['Bhairao', 'ਭੈਰਉ', 'raag'],
  ['Basant', 'ਬਸੰਤੁ', 'raag'], ['Sarang', 'ਸਾਰਗ', 'raag'], ['Malar', 'ਮਲਾਰ', 'raag'], ['Kanara', 'ਕਾਨੜਾ', 'raag'], ['Kalyan', 'ਕਲਿਆਨ', 'raag'],
  ['Prabhati', 'ਪ੍ਰਭਾਤੀ', 'raag'], ['Jaijavanti', 'ਜੈਜਾਵੰਤੀ', 'raag'],
  ['Salok Sahaskriti', 'ਸਲੋਕ ਸਹਸਕ੍ਰਿਤੀ', 'after'], ['Gatha', 'ਗਾਥਾ', 'after'], ['Phunhe', 'ਫੁਨਹੇ', 'after'], ['Chaubole', 'ਚਉਬੋਲੇ', 'after'],
  ['Salok Kabir', 'ਸਲੋਕ ਕਬੀਰ', 'after'], ['Salok Farid', 'ਸਲੋਕ ਫਰੀਦ', 'after'], ['Swayye Sri Mukhbak', 'ਸਵਈਏ ਸ੍ਰੀ ਮੁਖਬਾਕ੍ਯ', 'after'],
  ['Swayye of the Bhatts', 'ਸਵਈਏ', 'after'], ['Swayye of the Bhatts', 'ਸਵਈਏ', 'after'], ['Swayye of the Bhatts', 'ਸਵਈਏ', 'after'], ['Swayye of the Bhatts', 'ਸਵਈਏ', 'after'], ['Swayye of the Bhatts', 'ਸਵਈਏ', 'after'],
  ['Salok Vaaran te Vadheek', 'ਸਲੋਕ ਵਾਰਾਂ ਤੇ ਵਧੀਕ', 'after'], ['Salok Mahala 9', 'ਸਲੋਕ ਮਹਲਾ ੯', 'after'], ['Mundavani', 'ਮੁੰਦਾਵਣੀ', 'after'], ['Raagmala', 'ਰਾਗ ਮਾਲਾ', 'after'],
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const SECTIONS: Section[] = [];
for (const s of raw.sections) {
  const [name, gurmukhi, part] = NAMES[s.n - 1];
  const last = SECTIONS[SECTIONS.length - 1];
  if (last?.name === name) { last.to = Math.max(last.to, s.to); last.lines += s.lines; continue; } // the Bhatts' swayye as one
  SECTIONS.push({ n: s.n, key: slug(name), name, gurmukhi, part, from: s.from, to: s.to, lines: s.lines, ghar: s.ghar });
}
export const ANGS = raw.angs;
export const RAAGS = SECTIONS.filter(s => s.part === 'raag');
export const PART_NAME: Record<Part, string> = { before: 'Before the raags', raag: 'The raags', after: 'After the raags' };
export const partRange = (p: Part) => { const ss = SECTIONS.filter(s => s.part === p); return { from: ss[0].from, to: ss[ss.length - 1].to }; };

/** The well-known banis inside the sections, with their angs (checked against the database's own bani lists). */
export interface Bani { name: string; gurmukhi: string; from: number; to: number; section: string; author: string; form: string }
export const BANIS: Bani[] = [
  { name: 'Japji Sahib', gurmukhi: 'ਜਪੁ ਜੀ ਸਾਹਿਬ', from: 1, to: 8, section: 'japji-sahib', author: 'Guru Nanak', form: 'Mool Mantar, a salok, 38 pauris and a closing salok' },
  { name: 'So Dar', gurmukhi: 'ਸੋ ਦਰੁ', from: 8, to: 10, section: 'so-dar', author: 'Guru Nanak, Guru Ram Das, Guru Arjan', form: 'five shabads' },
  { name: 'So Purakh', gurmukhi: 'ਸੋ ਪੁਰਖੁ', from: 10, to: 12, section: 'so-purakh', author: 'Guru Ram Das, Guru Nanak, Guru Arjan', form: 'four shabads' },
  { name: 'Sohila', gurmukhi: 'ਸੋਹਿਲਾ', from: 12, to: 13, section: 'sohila', author: 'Guru Nanak, Guru Ram Das, Guru Arjan', form: 'five shabads' },
  { name: 'Barah Maha (Majh)', gurmukhi: 'ਬਾਰਹ ਮਾਹਾ ਮਾਂਝ', from: 133, to: 136, section: 'majh', author: 'Guru Arjan', form: 'twelve months, fourteen stanzas' },
  { name: 'Bavan Akhri', gurmukhi: 'ਬਾਵਨ ਅਖਰੀ', from: 250, to: 262, section: 'gauri', author: 'Guru Arjan', form: 'an acrostic on the letters' },
  { name: 'Sukhmani Sahib', gurmukhi: 'ਸੁਖਮਨੀ ਸਾਹਿਬ', from: 262, to: 296, section: 'gauri', author: 'Guru Arjan', form: '24 ashtpadis, each after a salok' },
  { name: 'Asa di Var', gurmukhi: 'ਆਸਾ ਦੀ ਵਾਰ', from: 462, to: 475, section: 'asa', author: 'Guru Nanak, with saloks of Guru Angad', form: 'a var of 24 pauris with saloks' },
  { name: 'Alahniyan', gurmukhi: 'ਅਲਾਹਣੀਆ', from: 578, to: 582, section: 'vadhans', author: 'Guru Nanak', form: 'songs of mourning' },
  { name: 'Laavan', gurmukhi: 'ਲਾਵਾਂ', from: 773, to: 774, section: 'suhi', author: 'Guru Ram Das', form: 'a chhant of four stanzas' },
  { name: 'Anand Sahib', gurmukhi: 'ਅਨੰਦੁ ਸਾਹਿਬ', from: 917, to: 922, section: 'ramkali', author: 'Guru Amar Das', form: '40 pauris' },
  { name: 'Sadd', gurmukhi: 'ਸਦੁ', from: 923, to: 924, section: 'ramkali', author: 'Baba Sundar', form: 'six stanzas' },
  { name: 'Oankar', gurmukhi: 'ਓਅੰਕਾਰੁ', from: 929, to: 938, section: 'ramkali', author: 'Guru Nanak', form: 'an acrostic of 54 pauris' },
  { name: 'Sidh Gosht', gurmukhi: 'ਸਿਧ ਗੋਸਟਿ', from: 938, to: 946, section: 'ramkali', author: 'Guru Nanak', form: 'a dialogue with the Siddhas, 73 pauris' },
  { name: 'Barah Maha (Tukhari)', gurmukhi: 'ਬਾਰਹ ਮਾਹਾ ਤੁਖਾਰੀ', from: 1107, to: 1110, section: 'tukhari', author: 'Guru Nanak', form: 'twelve months, seventeen stanzas' },
  { name: 'Majh ki Var', gurmukhi: 'ਵਾਰ ਮਾਝ ਕੀ', from: 137, to: 150, section: 'majh', author: 'Guru Nanak, with saloks of Guru Angad and Guru Amar Das', form: 'a var of 27 pauris with saloks' },
  { name: 'Bavan Akhri (Kabir)', gurmukhi: 'ਬਾਵਨ ਅਖਰੀ ਕਬੀਰ', from: 340, to: 343, section: 'gauri', author: 'Bhagat Kabir', form: 'an acrostic on the letters' },
  { name: 'Patti (Guru Nanak)', gurmukhi: 'ਪਟੀ', from: 432, to: 434, section: 'asa', author: 'Guru Nanak', form: 'an acrostic on the letters, 35 stanzas' },
  { name: 'Ghoriaan', gurmukhi: 'ਘੋੜੀਆ', from: 575, to: 576, section: 'vadhans', author: 'Guru Ram Das', form: 'two wedding songs' },
  { name: 'Ramkali ki Var (Satta and Balwand)', gurmukhi: 'ਰਾਮਕਲੀ ਕੀ ਵਾਰ ਰਾਇ ਬਲਵੰਡਿ ਤਥਾ ਸਤੈ ਡੂਮਿ', from: 966, to: 968, section: 'ramkali', author: 'Satta and Balwand', form: 'a var of eight pauris' },
  { name: 'Salok Mahala 9', gurmukhi: 'ਸਲੋਕ ਮਹਲਾ ੯', from: 1426, to: 1429, section: 'salok-mahala-9', author: 'Guru Tegh Bahadur', form: '57 saloks' },
];

/** Authors with their share of the Granth's lines (from the database). The database writes Satta and Balwand as one. */
export const AUTHORS = raw.authors.map(a => ({ name: a.name, gurmukhi: a.gurmukhi, lines: a.lines }));

/** Where a `[granth: …]` card or a lesson's map points: a section, a bani, a part, or "262-296". */
export function lookup(name: string): { name: string; from: number; to: number; where: string } | null {
  const k = name.trim().toLowerCase();
  const range = /^(\d+)\s*[-–]\s*(\d+)$/.exec(k);
  if (range) return { name, from: +range[1], to: +range[2], where: `angs ${range[1]}–${range[2]}` };
  for (const p of ['before', 'raag', 'after'] as Part[]) if (PART_NAME[p].toLowerCase() === k) { const r = partRange(p); return { name: PART_NAME[p], ...r, where: `angs ${r.from}–${r.to}` }; }
  const b = BANIS.find(x => x.name.toLowerCase() === k);
  const angs = (f: number, t: number) => (f === t ? `ang ${f}` : `angs ${f}–${t}`);
  if (b) { const s = SECTIONS.find(x => x.key === b.section)!; return { name: b.name, from: b.from, to: b.to, where: `${angs(b.from, b.to)}, ${s.part === 'raag' ? `in Raag ${s.name}` : PART_NAME[s.part].toLowerCase()}` }; }
  const s = SECTIONS.find(x => x.name.toLowerCase() === k || `raag ${x.name}`.toLowerCase() === k || x.key === k);
  if (s) return { name: s.part === 'raag' ? `Raag ${s.name}` : s.name, from: s.from, to: s.to, where: `${angs(s.from, s.to)}, ${s.part === 'raag' ? `raag ${RAAGS.indexOf(s) + 1} of 31` : PART_NAME[s.part].toLowerCase()}` };
  return null;
}

// ---- ghar and taal -------------------------------------------------------------------------------------------------
// A shabad's heading often names a ghar (ਘਰੁ ੧ … ਘਰੁ ੧੭). Gurmat Sangeet teachers commonly read ghar N as a taal with N
// claps (taalis), the list below as given by SikhiWiki ("Ghar") and SearchGurbani ("Taals in Gurmat Sangeet"). What ghar
// means is debated (a taal, a register, a style of singing), so the cards say "commonly sung as". Only the first four
// taals have one standard structure in Hindustani music; for the rest the list gives just the claps and beats.
export interface Taal { ghar: number; name: string; taalis: number; matras: number; vibhag?: number[]; marks?: string[]; theka?: string; note?: string }
export const TAALS: Taal[] = [
  { ghar: 1, name: 'Dadra', taalis: 1, matras: 6, vibhag: [3, 3], marks: ['X', '0'], theka: 'Dha Dhi Na | Dha Ti Na' },
  { ghar: 2, name: 'Rupak', taalis: 2, matras: 7, vibhag: [3, 2, 2], marks: ['0', '2', '3'], theka: 'Ti Ti Na | Dhi Na | Dhi Na', note: 'Rupak begins on the wave (khali): the first beat is both sam and khali' },
  { ghar: 3, name: 'Teentaal', taalis: 3, matras: 16, vibhag: [4, 4, 4, 4], marks: ['X', '2', '0', '3'], theka: 'Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha' },
  { ghar: 4, name: 'Chautaal', taalis: 4, matras: 12, vibhag: [2, 2, 2, 2, 2, 2], marks: ['X', '0', '2', '0', '3', '4'], theka: 'Dha Dha | Din Ta | Kita Dha | Din Ta | Tita Kata | Gadi Gana', note: 'played on the pakhawaj' },
  { ghar: 5, name: 'Panj Taal (Sawari)', taalis: 5, matras: 15 },
  { ghar: 6, name: 'Khat Taal', taalis: 6, matras: 18 },
  { ghar: 7, name: 'Mat Taal', taalis: 7, matras: 21 },
  { ghar: 8, name: 'Asht Mangal', taalis: 8, matras: 22 },
  { ghar: 9, name: 'Mohini', taalis: 9, matras: 23 },
  { ghar: 10, name: 'Brahm Taal', taalis: 10, matras: 28 },
  { ghar: 11, name: 'Rudra Taal', taalis: 11, matras: 32 },
  { ghar: 12, name: 'Vishnu Taal', taalis: 12, matras: 36 },
  { ghar: 13, name: 'Muchkund', taalis: 13, matras: 34 },
  { ghar: 14, name: 'Mahashani', taalis: 14, matras: 42 },
  { ghar: 15, name: 'Mishr Baran', taalis: 15, matras: 47 },
  { ghar: 16, name: 'Kul Taal', taalis: 16, matras: 42 },
  { ghar: 17, name: 'Charchari', taalis: 17, matras: 40, note: 'sources disagree; some give 14 beats' },
];
export const taalOf = (ghar: number) => TAALS.find(t => t.ghar === ghar) ?? null;
