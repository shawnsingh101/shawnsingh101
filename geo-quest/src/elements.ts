// The periodic table as data: where each element sits and what family it belongs to. Names and symbols are IUPAC's.
// La–Lu and Ac–Lr sit in the two rows below the table (the common printed layout), so "rare earths" is Sc, Y and a whole row.
import data from '../data/elements.json';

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

// ---- what the element card says --------------------------------------------------------------------------------
/** Where each name comes from, and where you meet it (one line per element, in order). */
const NOTES = `Greek for "water-former"|Fuel for rockets; most of it on Earth is locked in water
Greek helios, the Sun, where it was first seen|Balloons, and cooling MRI magnets
Greek lithos, stone|Rechargeable batteries
The mineral beryl|Light, stiff parts for satellites and X-ray windows
Borax, its mineral|Heat-resistant glass
Latin carbo, charcoal|The basis of all living things
Greek for "niter-former"|Most of the air, and fertilizer
Greek for "acid-former"|What we breathe
The mineral fluorspar, used as a flux|Toothpaste compounds and nonstick coatings
Greek neos, new|Red-orange glowing signs
English soda|Table salt, with chlorine
Magnesia, a district in Greece|Light alloys; the center of chlorophyll
Latin alumen, alum|Cans, foil and aircraft
Latin silex, flint|Computer chips, sand and glass
Greek for "light-bearer"|DNA, bones and fertilizer
Latin sulpur, brimstone|Rubber and sulfuric acid
Greek chloros, pale green|Cleaning water; table salt
Greek argos, idle, because it barely reacts|Fills light bulbs and shields welding
English potash|Fertilizer, and nerve signals
Latin calx, lime|Bones, teeth and cement
Latin Scandia, Scandinavia|Strong aluminum alloys for bikes
The Titans of Greek myth|Aircraft, implants and white paint
Vanadis, a Norse goddess|Tough steel
Greek chroma, color|Stainless steel and shiny plating
Latin magnes, magnet|Steelmaking and batteries
An Anglo-Saxon word, iren|Steel, and the hemoglobin in blood
German Kobold, goblin|Blue glass and batteries
German Kupfernickel, "copper demon"|Coins, stainless steel and batteries
Latin cuprum, from the island of Cyprus|Electrical wiring
German Zink|Galvanizing steel against rust
Latin Gallia, France|LEDs; it melts in your hand
Latin Germania, Germany|Fiber optics and infrared lenses
Greek arsenikon, a yellow pigment|Semiconductors; famous as a poison
Greek selene, the Moon|Glassmaking, and a trace nutrient
Greek bromos, stench|Flame retardants
Greek kryptos, hidden|Some lamps and lasers
Latin rubidus, deep red|Atomic clocks
Strontian, a village in Scotland|Red fireworks
Ytterby, a village in Sweden|LEDs and lasers
The mineral zircon|Cladding for nuclear fuel
Niobe, daughter of Tantalus|Strong steel and superconducting magnets
Greek molybdos, lead|Hardening steel
Greek technetos, artificial|Medical scans
Latin Ruthenia, the Rus lands|Hard electrical contacts
Greek rhodon, rose|Catalytic converters
The asteroid Pallas|Catalytic converters and jewelry
An Old English word, seolfor|Jewelry, mirrors and solar panels
Greek kadmeia, a zinc ore|Batteries and pigments
The indigo line in its spectrum|Touchscreens
An Old English word, tin|Solder, and coating food cans
Probably medieval Latin antimonium|Flame retardants and lead batteries
Latin tellus, the Earth|Solar panels
Greek iodes, violet|Thyroid health and antiseptics
Greek xenos, stranger|Bright headlamps and spacecraft engines
Latin caesius, sky blue|The clocks that define the second
Greek barys, heavy|Barium meals for X-rays
Greek lanthanein, to lie hidden|Camera lenses
The dwarf planet Ceres|Lighter flints and polishing glass
Greek for "green twin"|Strong magnets and yellow glass
Greek for "new twin"|The strongest common magnets
Prometheus, who stole fire|Nuclear batteries
The mineral samarskite|Heat-resistant magnets
Europe|Red phosphors and banknote security marks
The chemist Johan Gadolin|MRI contrast agents
Ytterby, a village in Sweden|Green phosphors
Greek dysprositos, hard to get|Magnets in electric motors
Holmia, Latin for Stockholm|Very strong research magnets
Ytterby, a village in Sweden|Amplifiers in fiber-optic cables
Thule, a mythical far northern land|Portable X-ray sources
Ytterby, a village in Sweden|Atomic clocks and lasers
Lutetia, Latin for Paris|PET scanners
Hafnia, Latin for Copenhagen|Reactor control rods and chips
Tantalus of Greek myth|Capacitors in phones
Swedish for "heavy stone"|Drill bits and light bulb filaments
The Rhine river|Jet engine alloys
Greek osme, smell|Hard pen tips
Iris, the rainbow|Spark plugs; rare on Earth, common in meteorites
Spanish platina, "little silver"|Catalytic converters and jewelry
An Old English word for yellow|Jewelry, money and electronics
The planet and the Roman god Mercury|Old thermometers and some lamps
Greek thallos, green shoot|Infrared optics; very poisonous
An Old English word, lead|Car batteries and X-ray shielding
German Wismut|Stomach medicine and fire sprinklers
Poland, Marie Curie's homeland|Static eliminators
Greek astatos, unstable|Studied for cancer treatment
Radium, which gives it off|A radioactive gas that can collect in basements
France|Research only
Latin radius, ray|Once made watch dials glow
Greek aktis, ray|Studied for cancer treatment
Thor, the Norse god of thunder|A possible nuclear fuel
"Before actinium", which it decays into|Research only
The planet Uranus|Nuclear fuel
The planet Neptune|Research; a source for spacecraft fuel
Pluto|Weapons, reactors and spacecraft power
The Americas|Smoke detectors
Marie and Pierre Curie|Power for instruments on Mars rovers
Berkeley, California|Making heavier elements
California|Starting nuclear reactors
Albert Einstein|Research only
Enrico Fermi|Research only
Dmitri Mendeleev|Research only
Alfred Nobel|Research only
Ernest Lawrence, inventor of the cyclotron|Research only
Ernest Rutherford|Research only
Dubna, a Russian science town|Research only
The chemist Glenn Seaborg|Research only
Niels Bohr|Research only
Hesse, a German state|Research only
Lise Meitner|Research only
Darmstadt, Germany|Research only
Wilhelm Rontgen, who found X-rays|Research only
Nicolaus Copernicus|Research only
Nihon, Japan|Research only
The Flerov laboratory in Russia|Research only
The Moscow region|Research only
The Livermore laboratory in California|Research only
Tennessee|Research only
The physicist Yuri Oganessian|Research only`.split('\n').map(l => l.split('|'));
/** The word behind each symbol that doesn't match the English name. */
const SYMBOL_FROM: Record<string, [string, string]> = { Na: ['natrium', 'Latin'], K: ['kalium', 'Latin'], Fe: ['ferrum', 'Latin'], Cu: ['cuprum', 'Latin'], Ag: ['argentum', 'Latin'], Sn: ['stannum', 'Latin'], Sb: ['stibium', 'Latin'], W: ['Wolfram', 'German'], Au: ['aurum', 'Latin'], Hg: ['hydrargyrum', 'Latin, from Greek'], Pb: ['plumbum', 'Latin'] };

interface Raw { wiki: string; image?: string; mass?: number; melts?: number; boils?: number; found?: number }
const RAW = data as Record<string, Raw>;
/** Hand corrections to Wikidata (°C and years). */
const FIX: Record<string, Partial<Raw>> = { C: { melts: undefined, boils: undefined }, P: { melts: 44, boils: 281 }, He: { melts: undefined }, Al: { boils: 2470 }, Ag: { boils: 2162 }, B: { found: 1808 }, At: { melts: undefined, boils: undefined }, Fr: { melts: undefined } };
const ANCIENT = ['C', 'S', 'Fe', 'Cu', 'Zn', 'Ag', 'Sn', 'Sb', 'Au', 'Hg', 'Pb'];

export interface Facts { wiki: string; image?: string; origin: string; use: string; symbolFrom?: [string, string]; rows: [string, string][] }
const temp = (c: number) => `${c.toLocaleString('en-US')} °C`;
export function factsOf(e: Element): Facts {
  const r: Raw = { ...RAW[e.z], ...FIX[e.symbol] }, [origin, use] = NOTES[e.z - 1];
  // Past einsteinium too little has ever been made to measure: what's listed there is predicted, so it's left out.
  const measured = e.z <= 99;
  const state = e.z > 99 ? 'Not known' : ['Br', 'Hg'].includes(e.symbol) ? 'Liquid' : [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(e.z) ? 'Gas' : 'Solid';
  const rows: [string, string][] = [['Atomic mass', r.mass ? String(r.mass) : ''], ['At room temp', state],
    ['Melts', measured && r.melts != null ? temp(r.melts) : ''], ['Boils', measured && r.boils != null ? temp(r.boils) : ''],
    ['Discovered', ANCIENT.includes(e.symbol) ? 'Ancient times' : e.symbol === 'As' || e.symbol === 'Bi' ? 'Middle Ages' : r.found ? String(r.found) : '']];
  return { wiki: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(r.wiki.replace(/ /g, '_')), image: e.z <= 100 ? r.image : undefined, origin, use, symbolFrom: SYMBOL_FROM[e.symbol], rows: rows.filter(x => x[1]) };
}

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
