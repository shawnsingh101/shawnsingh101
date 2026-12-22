// Facts and a picture for each element, from Wikidata, into data/elements.json (run by hand: node scripts/sync-elements.mjs).
// The sentence on uses and the name each odd symbol comes from are written by hand in src/elements.ts.
import { writeFileSync } from 'node:fs';
const sparql = async q => {
  const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'User-Agent': 'geo-quest-sync' } });
  if (!r.ok) throw new Error(`Wikidata ${r.status}`);
  return (await r.json()).results.bindings;
};
const base = '?e wdt:P31 wd:Q11344; wdt:P1086 ?z. FILTER(?z >= 1 && ?z <= 118)';
const out = {};
for (let z = 1; z <= 118; z++) out[z] = {};
for (const b of await sparql(`SELECT ?z ?e ?title ?img WHERE { ${base} ?a schema:about ?e; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?title. OPTIONAL { ?e wdt:P18 ?img } }`)) {
  const o = out[b.z.value];
  o.wiki ??= b.title.value;
  if (b.img) o.image ??= decodeURIComponent(b.img.value.split('/Special:FilePath/')[1]);
}
// Temperatures arrive in Celsius, kelvin or Fahrenheit: all become Celsius.
const UNIT = { Q25267: v => v, Q11579: v => v - 273.15, Q42289: v => (v - 32) / 1.8 };
for (const [key, prop] of [['melts', 'P2101'], ['boils', 'P2102']])
  for (const b of await sparql(`SELECT ?z ?v ?u WHERE { ${base} ?e p:${prop} ?s. ?s psv:${prop} [wikibase:quantityAmount ?v; wikibase:quantityUnit ?u]; wikibase:rank ?rank. FILTER(?rank != wikibase:DeprecatedRank) }`)) {
    const to = UNIT[b.u.value.split('/').pop()];
    if (to) out[b.z.value][key] ??= Math.round(to(+b.v.value));
  }
for (const b of await sparql(`SELECT ?z ?v WHERE { ${base} ?e wdt:P2067 ?v }`)) out[b.z.value].mass ??= Math.round(+b.v.value * 1000) / 1000;
for (const b of await sparql(`SELECT ?z (MIN(YEAR(?d)) AS ?y) WHERE { ${base} ?e wdt:P575 ?d } GROUP BY ?z`)) if (b.y) out[b.z.value].found = +b.y.value;
const missing = Object.entries(out).filter(([, o]) => !o.wiki).map(([z]) => z);
if (missing.length) throw new Error('No article for ' + missing.join(' ')); // keep the last good copy
writeFileSync(new URL('../data/elements.json', import.meta.url), '{\n' + Object.entries(out).map(([z, o]) => `"${z}":${JSON.stringify(o)}`).join(',\n') + '\n}\n');
