// The periodic table as data: where each element sits and what family it belongs to. Names and symbols are IUPAC's.
// La–Lu and Ac–Lr sit in the two rows below the table (the common printed layout), so "rare earths" is Sc, Y and a whole row.
const ROWS = `H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Cesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson`;

export type Family = 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'lanthanide' | 'actinide' | 'unknown';
export const FAMILY_NAME: Record<Family, string> = {
  alkali: 'Alkali metals', alkaline: 'Alkaline earth metals', transition: 'Transition metals', post: 'Post-transition metals', metalloid: 'Metalloids',
  nonmetal: 'Other nonmetals', halogen: 'Halogens', noble: 'Noble gases', lanthanide: 'Lanthanides', actinide: 'Actinides', unknown: 'Not yet known',
};

export interface Element { z: number; symbol: string; name: string; family: Family; period: number; group: number | null; col: number; row: number }

function place(z: number): { period: number; group: number | null; col: number; row: number } {
  const period = z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7;
  // The two rows underneath: row 9 and 10 (row 8 is the gap).
  if ((z >= 57 && z <= 71) || (z >= 89 && z <= 103)) return { period, group: null, col: z - (z <= 71 ? 57 : 89) + 3, row: z <= 71 ? 9 : 10 };
  const start = [1, 3, 11, 19, 37, 55, 87][period - 1];
  let n = z - start + 1; // position in the period
  if (period === 1) n = z === 1 ? 1 : 18;
  else if (period <= 3) n = n <= 2 ? n : n + 10;
  else if (period >= 6 && n > 2) n -= 14;
  return { period, group: n, col: n, row: period };
}

const METALLOIDS = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'], NONMETALS = ['H', 'C', 'N', 'O', 'P', 'S', 'Se'], POST = ['Al', 'Ga', 'In', 'Sn', 'Tl', 'Pb', 'Bi', 'Po'];
function family(symbol: string, z: number, group: number | null): Family {
  if (group === null) return z <= 71 ? 'lanthanide' : 'actinide';
  if (z >= 109) return 'unknown'; // too few atoms made to know how they behave
  if (group === 18) return 'noble';
  if (group === 17) return 'halogen';
  if (METALLOIDS.includes(symbol)) return 'metalloid';
  if (NONMETALS.includes(symbol)) return 'nonmetal';
  if (POST.includes(symbol)) return 'post';
  if (group === 1) return 'alkali';
  if (group === 2) return 'alkaline';
  return 'transition';
}

export const ELEMENTS: Element[] = ROWS.split(',').map((r, i) => {
  const [symbol, name] = r.split(' '), at = place(i + 1);
  return { z: i + 1, symbol, name, family: family(symbol, i + 1, at.group), ...at };
});
export const BY_SYMBOL = new Map(ELEMENTS.map(e => [e.symbol, e]));

/** A periodic table question: the elements to select, ones that are fine either way (the family's edge is debated), and
 *  whether the table is shown blank (the question is where the element sits). */
export interface TableQ { answer: string[]; also: string[]; blank: boolean }

/** "He Ne Ar | also: Og | blank" (the inside of a [table: …] card). Returns any symbols it doesn't know, for the audit. */
export function parseTable(spec: string): TableQ & { unknown: string[] } {
  const q: TableQ & { unknown: string[] } = { answer: [], also: [], blank: false, unknown: [] };
  for (const part of spec.split('|').map(x => x.trim())) {
    if (part === 'blank') { q.blank = true; continue; }
    const also = /^also:/i.test(part);
    for (const s of part.replace(/^also:/i, '').split(/[\s,]+/).filter(Boolean)) (BY_SYMBOL.has(s) ? (also ? q.also : q.answer) : q.unknown).push(s);
  }
  return q;
}

/** Partial credit: right picks minus wrong ones, out of the number asked for (so selecting everything earns nothing). */
export function tableScore(q: TableQ, picked: Set<string>) {
  const got = q.answer.filter(s => picked.has(s)).length;
  const wrong = [...picked].filter(s => !q.answer.includes(s) && !q.also.includes(s)).length;
  return { got, wrong, total: q.answer.length, net: Math.max(0, got - wrong) };
}
