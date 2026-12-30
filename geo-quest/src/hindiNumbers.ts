// Hindi numbers. 0 to 100 are each their own word; above that they combine regularly, in the Indian system
// (हज़ार, लाख, करोड़, अरब, खरब) instead of millions and billions. Not checked by a speaker.
const ONES = `शून्य shoony|एक ek|दो do|तीन teen|चार chaar|पाँच paanch|छह chhah|सात saat|आठ aath|नौ nau|दस das
ग्यारह gyaarah|बारह baarah|तेरह terah|चौदह chaudah|पंद्रह pandrah|सोलह solah|सत्रह satrah|अठारह athaarah|उन्नीस unnees|बीस bees
इक्कीस ikkees|बाईस baaees|तेईस teees|चौबीस chaubees|पच्चीस pachchees|छब्बीस chhabbees|सत्ताईस sattaaees|अट्ठाईस atthaaees|उनतीस untees|तीस tees
इकतीस iktees|बत्तीस battees|तैंतीस taintees|चौंतीस chauntees|पैंतीस paintees|छत्तीस chhattees|सैंतीस saintees|अड़तीस artees|उनतालीस untaalees|चालीस chaalees
इकतालीस iktaalees|बयालीस bayaalees|तैंतालीस taintaalees|चवालीस chavaalees|पैंतालीस paintaalees|छियालीस chhiyaalees|सैंतालीस saintaalees|अड़तालीस artaalees|उनचास unchaas|पचास pachaas
इक्यावन ikyaavan|बावन baavan|तिरपन tirpan|चौवन chauvan|पचपन pachpan|छप्पन chhappan|सत्तावन sattaavan|अट्ठावन atthaavan|उनसठ unsath|साठ saath
इकसठ iksath|बासठ baasath|तिरेसठ tiresath|चौंसठ chaunsath|पैंसठ painsath|छियासठ chhiyaasath|सड़सठ sarsath|अड़सठ arsath|उनहत्तर unhattar|सत्तर sattar
इकहत्तर ikhattar|बहत्तर bahattar|तिहत्तर tihattar|चौहत्तर chauhattar|पचहत्तर pachhattar|छिहत्तर chhihattar|सतहत्तर satahattar|अठहत्तर athhattar|उनासी unaasee|अस्सी assee
इक्यासी ikyaasee|बयासी bayaasee|तिरासी tiraasee|चौरासी chauraasee|पचासी pachaasee|छियासी chhiyaasee|सत्तासी sattaasee|अट्ठासी atthaasee|नवासी navaasee|नब्बे nabbe
इक्यानवे ikyaanve|बानवे baanve|तिरानवे tiraanve|चौरानवे chauraanve|पंचानवे panchaanve|छियानवे chhiyaanve|सत्तानवे sattaanve|अट्ठानवे atthaanve|निन्यानवे ninyaanve`
  .split(/[|\n]/).map(x => x.split(' ') as [string, string]);

const UNITS: [number, string, string][] = [[1e11, 'खरब', 'kharab'], [1e9, 'अरब', 'arab'], [1e7, 'करोड़', 'karor'], [1e5, 'लाख', 'laakh'], [1e3, 'हज़ार', 'hazaar'], [100, 'सौ', 'sau']];
export const MAX = 1e13 - 1;

export interface Said { hi: string; roman: string }

export function sayNumber(n: number): Said {
  if (n < 100) return { hi: ONES[n][0], roman: ONES[n][1] };
  const parts: Said[] = [];
  for (const [size, hi, roman] of UNITS) {
    const count = Math.floor(n / size);
    if (!count) continue;
    const c = sayNumber(count);
    parts.push({ hi: `${c.hi} ${hi}`, roman: `${c.roman} ${roman}` });
    n -= count * size;
  }
  if (n) parts.push(sayNumber(n));
  return { hi: parts.map(p => p.hi).join(' '), roman: parts.map(p => p.roman).join(' ') };
}

/** A year as it is said: 1100 to 1999 go in hundreds (उन्नीस सौ पैंतालीस), others as ordinary numbers. */
export function sayYear(y: number): Said {
  if (y < 1100 || y > 1999) return sayNumber(y);
  const c = sayNumber(Math.floor(y / 100)), rest = y % 100 ? sayNumber(y % 100) : null;
  return { hi: `${c.hi} सौ${rest ? ' ' + rest.hi : ''}`, roman: `${c.roman} sau${rest ? ' ' + rest.roman : ''}` };
}

const MONTHS: [string, string, string][] = [['January', 'जनवरी', 'janvaree'], ['February', 'फ़रवरी', 'farvaree'], ['March', 'मार्च', 'maarch'], ['April', 'अप्रैल', 'aprail'], ['May', 'मई', 'maee'], ['June', 'जून', 'joon'],
  ['July', 'जुलाई', 'julaaee'], ['August', 'अगस्त', 'agast'], ['September', 'सितंबर', 'sitambar'], ['October', 'अक्तूबर', 'aktoobar'], ['November', 'नवंबर', 'navambar'], ['December', 'दिसंबर', 'disambar']];

/** A date, day then month then year. */
export function sayDate(day: number, month: number, year: number): Said & { shown: string } {
  const d = sayNumber(day), [name, hi, roman] = MONTHS[month], y = sayYear(year);
  return { shown: `${day} ${name} ${year}`, hi: `${d.hi} ${hi} ${y.hi}`, roman: `${d.roman} ${roman} ${y.roman}` };
}

/** The building blocks above 100, with the English name of each size. */
export const BIG: [number, string][] = [[100, 'one hundred'], [1e3, 'one thousand'], [1e4, 'ten thousand'], [1e5, 'one hundred thousand (a lakh)'], [1e6, 'one million'], [1e7, 'ten million (a crore)'], [1e8, 'one hundred million'], [1e9, 'one billion'], [1e10, 'ten billion'], [1e11, 'one hundred billion'], [1e12, 'one trillion']];
