// Gurmukhi → Devanagari, so a device with no Punjabi voice can still read Punjabi aloud with its Hindi voice.
// iPhones, iPads, Macs and Windows ship no Punjabi voice (Android has one with Google's speech engine), but all have a
// Hindi one. The two scripts' Unicode blocks are laid out in parallel (ਕ U+0A15 ↔ क U+0915), so most letters move
// across by one offset; the few Gurmukhi-only signs are spelled out: tippi → anusvara, addak doubles the next
// consonant, the vowel carriers ੲ and ੳ take their vowel, ੴ is said "ek onkar".
const OFFSET = 0x0900 - 0x0a00;
const UNASPIRATED: Record<string, string> = { ख: 'क', घ: 'ग', छ: 'च', झ: 'ज', ठ: 'ट', ढ: 'ड', थ: 'त', ध: 'द', फ: 'प', भ: 'ब' };

export function gurmukhiToDevanagari(text: string): string {
  const s = text.replace(/ੴ/g, 'एक ओंकार ');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], code = c.charCodeAt(0), next = s[i + 1] ?? '';
    if (code < 0x0a00 || code > 0x0a7f) { out += c; continue; }
    if (c === 'ੰ') { out += 'ं'; continue; }                                  // tippi: a nasal, as anusvara
    if (c === 'ੱ') {                                                          // addak: doubles the next consonant
      const n = next.charCodeAt(0);
      // An aspirate doubles as its plain partner plus itself, as Hindi writes it: ਸਿੱਖੀ → सिक्खी, not सिख्खी.
      if (n >= 0x0a15 && n <= 0x0a5e) out += (UNASPIRATED[String.fromCharCode(n + OFFSET)] ?? String.fromCharCode(n + OFFSET)) + '्';
      continue;
    }
    if (c === 'ਸ' && next === '਼') { out += 'श'; i++; continue; }              // ਸ਼ written as ਸ + nukta
    if (c === 'ੲ') { out += ({ 'ਿ': 'इ', 'ੀ': 'ई', 'ੇ': 'ए' } as Record<string, string>)[next] ?? 'इ'; if ('ਿੀੇ'.includes(next)) i++; continue; }
    if (c === 'ੳ') { out += ({ 'ੁ': 'उ', 'ੂ': 'ऊ', 'ੋ': 'ओ' } as Record<string, string>)[next] ?? 'उ'; if ('ੁੂੋ'.includes(next)) i++; continue; }
    if (c === 'ੵ') { out += '्य'; continue; }                                  // yakash: a half ya
    if (code >= 0x0a66 && code <= 0x0a6f) { out += String.fromCharCode(code + OFFSET); continue; } // digits
    out += String.fromCharCode(code + OFFSET);
  }
  return out;
}
