// Shared by the release watcher and the weekly report: pulls numbers out of public/data/dashboard.json, writes the
// plain-English "what it means" notes, and lays an email out as HTML + text.
// The notes come from rules (always available). If ANTHROPIC_API_KEY is set, Claude writes the analysis instead from the same
// numbers (and is told to use no others); if that call fails the rules text is used.
import { readFileSync } from 'node:fs';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const n = (v, d = 1) => (v == null || !isFinite(v) ? '–' : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
export const sgn = (v, d = 1, suf = '') => (v == null || !isFinite(v) ? '–' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${n(Math.abs(v), d)}${suf}`);
export const monthName = iso => new Date(iso.slice(0, 7) + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const shortDay = iso => new Date(iso.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The dashboard file as a lookup: get('inflation', 'CPIAUCSL') → row. */
export function loadDash(path) {
  const d = JSON.parse(readFileSync(path, 'utf8'));
  const by = Object.fromEntries(d.sections.map(s => [s.id, s]));
  return { d, by, get: (sec, id) => by[sec]?.rows?.find(r => r.id === id && !r.missing) ?? null };
}
/** Value at or before a date in a [[date, value], …] history. */
export const at = (hist, date) => { let best = null; for (const [d, v] of hist ?? []) { if (d <= date) best = v; else break; } return best; };
export const daysBack = (iso, k) => new Date(Date.parse(iso.slice(0, 10) + 'T12:00:00Z') - k * 864e5).toISOString().slice(0, 10);
/** Change over the last `k` days of a daily series: percent ('pct') or absolute ('abs'). */
export function change(r, k, mode) {
  if (!r?.hist?.length) return null;
  const last = r.hist.at(-1), ref = at(r.hist, daysBack(last[0], k));
  if (ref == null) return null;
  return mode === 'pct' ? (100 * (last[1] - ref)) / ref : last[1] - ref;
}

// ---------- rules: what the numbers say ----------
// Compared at the one decimal place the reader sees, so 2.9% vs 2.9% is "unchanged" even if the unrounded numbers differ a little.
const r1 = x => Math.round(x * 10) / 10;
const arrow = (v, p) => (p == null ? 'at' : r1(v) > r1(p) ? 'up from' : r1(v) < r1(p) ? 'down from' : 'unchanged from');
const dir = (v, p, up, down, same) => (p == null ? same : r1(v) > r1(p) ? up : r1(v) < r1(p) ? down : same);
const rose = x => (x < 0 ? `fell ${n(-x, 1)}%` : `rose ${n(x, 1)}%`);

export function cpiNotes(f) {
  const out = [];
  out.push(`Headline consumer prices ${rose(f.mm)} on the month and ${n(f.yoy, 1)}% over the year, ${arrow(f.yoy, f.yoyPrev)} ${n(f.yoyPrev, 1)}% in the prior month: inflation ${dir(f.yoy, f.yoyPrev, 're-accelerated', 'cooled', 'held steady')}.`);
  if (f.coreYoy != null) out.push(`Core CPI (excluding food and energy) ${rose(f.coreMm)} on the month and ${n(f.coreYoy, 1)}% over the year (${arrow(f.coreYoy, f.coreYoyPrev)} ${n(f.coreYoyPrev, 1)}%), ${sgn(f.coreYoy - 2, 1)} points versus the Fed's 2% goal. Core is the better read on the underlying trend.`);
  if (f.yoy != null && f.coreYoy != null) out.push(f.yoy < f.coreYoy - 0.15 ? 'Headline is running below core, so falling food or energy prices are flattering the headline number.' : f.yoy > f.coreYoy + 0.15 ? 'Headline is running above core, so food and energy are adding to inflation beyond the underlying trend.' : 'Headline and core are close, so food and energy are not distorting the picture.');
  if (f.dff != null && f.corePce != null) out.push(`Policy context: the Fed funds rate is ${n(f.dff, 2)}% against core PCE inflation (the Fed's own gauge) of ${n(f.corePce, 1)}%, a real policy rate of about ${sgn(f.dff - f.corePce, 1)} points. ${f.dff - f.corePce > 1 ? 'That is clearly restrictive, which leaves room to cut if inflation keeps cooling.' : f.dff - f.corePce > 0 ? 'That is mildly restrictive.' : 'That is not restrictive: policy is below inflation.'}`);
  return out;
}
export function ppiNotes(f) {
  const out = [];
  out.push(`Producer prices (final demand) ${rose(f.mm)} on the month and ${n(f.yoy, 1)}% over the year, ${arrow(f.yoy, f.yoyPrev)} ${n(f.yoyPrev, 1)}%. Core PPI (excluding food, energy and trade margins) is ${n(f.coreYoy, 1)}% over the year.`);
  if (f.cpiYoy != null) {
    const gap = f.yoy - f.cpiYoy;
    out.push(`Against consumer inflation of ${n(f.cpiYoy, 1)}% the gap is ${sgn(gap, 1)} points. ${gap > 0.5 ? 'Producers are seeing costs rise faster than consumers are paying, so either margins are being squeezed or more of this is still to be passed on to shelf prices.' : gap < -0.5 ? 'Consumer prices are rising faster than producer prices, so firms are not facing the same cost pressure, or margins are widening: little new pass-through pressure.' : 'The two are moving together, which fits costs being passed through roughly in full.'}`);
  }
  return out;
}
export function jobsNotes(f) {
  const out = [];
  out.push(`Employers ${f.change >= 0 ? 'added' : 'cut'} ${n(Math.abs(f.change), 0)}k jobs in the month (prior month ${sgn(f.changePrev, 0)}k; three-month average ${n(f.avg3, 0)}k). The unemployment rate is ${n(f.unrate, 1)}%, ${arrow(f.unrate, f.unratePrev)} ${n(f.unratePrev, 1)}%.`);
  out.push(f.avg3 < 50 ? 'Hiring is very weak; below about 50k a month the economy is not keeping up with labor-force growth.' : f.avg3 < 120 ? 'Hiring is modest, in the range consistent with a cooling but not collapsing labor market.' : 'Hiring is solid.');
  if (f.earnYoy != null) out.push(`Average hourly earnings are up ${n(f.earnYoy, 1)}% over the year${f.cpiYoy != null ? `, ${f.earnYoy > f.cpiYoy ? 'ahead of' : 'behind'} consumer inflation of ${n(f.cpiYoy, 1)}%, so real pay is ${f.earnYoy > f.cpiYoy ? 'growing' : 'shrinking'} by about ${n(Math.abs(f.earnYoy - f.cpiYoy), 1)} points` : ''}.`);
  return out;
}
export function fomcNotes(f) {
  const out = [];
  out.push(f.decision ? `Decision: ${f.decision}` : 'The Fed has issued its statement; the decision text could not be read automatically, see the link.');
  if (f.dff != null) out.push(`Effective fed funds rate on the dashboard: ${n(f.dff, 2)}%.`);
  if (f.cpiYoy != null && f.corePce != null) out.push(`Backdrop: CPI inflation ${n(f.cpiYoy, 1)}%, core PCE ${n(f.corePce, 1)}% (goal 2%); unemployment ${n(f.unrate, 1)}%.`);
  return out;
}

/** The weekly technocratic read: one short paragraph per area, from thresholds on the dashboard numbers. */
export function weeklyNotes(L) {
  const g = (s, id) => L.get(s, id);
  const out = [];
  const sp = g('markets', 'SP500'), vix = g('markets', 'VIXCLS'), spW = change(sp, 7, 'pct'), spM = sp?.m1;
  if (sp) out.push(['Markets and risk appetite', `The S&P 500 is ${sgn(spW, 1, '%')} on the week and ${sgn(spM, 1, '%')} over the month${vix ? `; the VIX (expected volatility) is ${n(vix.value, 1)}, ${vix.value > 30 ? 'a fear level' : vix.value > 20 ? 'nervous territory' : 'calm'}` : ''}. ${spM < -10 ? 'The index is more than 10% below where it was a month ago: a correction.' : spM < -5 ? 'A meaningful pullback is under way.' : 'No sign of broad stress in equities.'}`]);
  const t2 = g('treasury', 'DGS2'), t10 = g('treasury', 'DGS10'), curve = g('stress', 'T10Y2Y'), dff = g('rates', 'DFF');
  if (t10) out.push(['Rates and the yield curve', `The 10-year Treasury yields ${n(t10.value, 2)}% (${sgn(change(t10, 7, 'abs'), 2)} points on the week) and the 2-year ${n(t2?.value, 2)}%. ${curve ? `The curve (10-year minus 2-year) is ${sgn(curve.value, 2)} points: ${curve.value < 0 ? 'inverted, a classic though early recession warning' : curve.value < 0.5 ? 'barely positive, so growth expectations are muted' : 'a normal upward slope'}.` : ''} ${dff ? `Fed funds is ${n(dff.value, 2)}%.` : ''}`]);
  const cpi = g('inflation', 'CPIAUCSL'), core = g('inflation', 'CPILFESL'), pce = g('inflation', 'PCEPILFE'), ppi = g('producer', 'PPIFIS'), gap = g('producer', 'GAP');
  if (cpi) out.push(['Inflation', `CPI is ${n(cpi.value, 1)}% (${arrow(cpi.value, cpi.prev)} ${n(cpi.prev, 1)}%), core CPI ${n(core?.value, 1)}% and core PCE, the Fed's gauge, ${n(pce?.value, 1)}% against a 2% goal. ${ppi && gap ? `Producer prices are ${n(ppi.value, 1)}% (${sgn(gap.value, 1)} points versus CPI): ${gap.value > 0.5 ? 'cost pressure upstream has not fully reached shelves.' : gap.value < -0.5 ? 'little new cost pressure from producers.' : 'costs are being passed through in step.'}` : ''} Market-implied 10-year inflation is ${n(g('stress', 'T10YIE')?.value, 2)}%.`]);
  const u = g('jobs', 'UNRATE'), pay = g('growth', 'PAYEMS'), claims = g('growth', 'ICSA');
  if (u) out.push(['Labor', `Unemployment is ${n(u.value, 1)}% (${arrow(u.value, u.prev)} ${n(u.prev, 1)}%). Payrolls changed by ${sgn(pay?.value, 0)}k last month; weekly jobless claims are ${n(claims?.value, 0)}k (${claims?.value > 260 ? 'elevated' : 'low'}); job openings ${n(g('growth', 'JTSJOL')?.value, 0)}k.`]);
  const gdp = g('growth', 'A191RL1Q225SBEA'), sent = g('growth', 'UMCSENT');
  if (gdp) out.push(['Growth and households', `Real GDP grew at a ${n(gdp.value, 1)}% annual pace last quarter. Consumer sentiment is ${n(sent?.value, 0)} (${sent?.value < 60 ? 'gloomy' : sent?.value < 80 ? 'subdued' : 'upbeat'}).`]);
  const hy = g('stress', 'BAMLH0A0HYM2'), ig = g('stress', 'BAMLC0A0CM'), nf = g('stress', 'NFCI'), cd = g('credit', 'DRCCLACBS'), cr = g('credit', 'TERMCBCCALLNS');
  if (hy) out.push(['Credit and financial conditions', `Junk-bond spreads are ${n(hy.value, 2)} points (${sgn(change(hy, 7, 'abs'), 2)} on the week; ${hy.value > 5 ? 'wide, lenders are nervous' : hy.value > 4 ? 'a little above calm' : 'tight, lenders are relaxed'}) and investment-grade ${n(ig?.value, 2)}. The Chicago Fed index reads ${sgn(nf?.value, 2)} (${nf?.value > 0 ? 'tighter than average' : 'looser than average'}). Card delinquencies are ${n(cd?.value, 2)}% at an average card rate of ${n(cr?.value, 1)}%${cd?.value > 3.5 ? ': household strain is visible' : ''}.`]);
  const usd = g('fx', 'DTWEXBGS'), gold = g('commodities', 'GOLD'), cu = g('commodities', 'COPPER'), oil = g('oil', 'DCOILWTICO');
  if (usd) out.push(['Dollar, commodities and the world', `The broad dollar index is ${sgn(change(usd, 7, 'pct'), 1, '%')} on the week. Gold ${sgn(change(gold, 7, 'pct'), 1, '%')}, copper ${sgn(change(cu, 7, 'pct'), 1, '%')}, WTI crude ${sgn(change(oil, 7, 'pct'), 1, '%')}. ${gold && cu ? (change(gold, 30, 'pct') > change(cu, 30, 'pct') + 3 ? 'Gold is outrunning copper: markets favor safety over growth.' : 'Copper is keeping pace with gold: no strong flight to safety.') : ''}`]);
  const fiscal = g('liquidity', 'FYFSGDA188S'), debt = g('liquidity', 'GFDEGDQ188S'), intr = g('liquidity', 'FYOIGDA188S');
  if (debt) out.push(['Government finances', `Federal debt is ${n(debt.value, 0)}% of GDP; the latest fiscal-year deficit was ${n(Math.abs(fiscal?.value), 1)}% of GDP and interest cost ${n(intr?.value, 1)}% of GDP${intr?.value > 3 ? ', a high burden that crowds out other spending' : ''}.`]);
  return out;
}

// ---------- optional: Claude writes the analysis from the same numbers ----------
export async function analysis(kind, facts, rules) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { paragraphs: rules, by: 'rules' };
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.REPORT_MODEL || 'claude-sonnet-5-5', max_tokens: 1800,
        system: 'You are a macroeconomic analyst writing a short, technocratic briefing for an intelligent non-specialist who wants to understand the financial health of the US and the world. Use ONLY the numbers given. Never invent figures, consensus forecasts or causes you cannot see in the data; say what the data cannot tell. Plain English, define jargon once, American spelling, no hype. Output 3 to 6 short paragraphs separated by blank lines, no headings, no bullet points.',
        messages: [{ role: 'user', content: `Briefing type: ${kind}\n\nNumbers (JSON):\n${JSON.stringify(facts)}\n\nA rules-based draft to improve on, not copy:\n${rules.map(x => (Array.isArray(x) ? x.join(': ') : x)).join('\n')}` }] }),
      signal: AbortSignal.timeout(90000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = (await r.json()).content?.filter(c => c.type === 'text').map(c => c.text).join('\n').trim();
    if (!text) throw new Error('empty');
    return { paragraphs: text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean), by: 'claude' };
  } catch (e) { console.warn(`Analysis by Claude failed (${e.message}); using the rules text.`); return { paragraphs: rules, by: 'rules' }; }
}

// ---------- layout ----------
const css = { body: 'font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1c2333;max-width:640px;margin:0 auto;padding:16px', h1: 'font-size:20px;margin:0 0 4px', h2: 'font-size:15px;margin:22px 0 6px;border-bottom:1px solid #d9dde6;padding-bottom:4px', p: 'font-size:14px;line-height:1.5;margin:6px 0', small: 'font-size:12px;color:#667', td: 'padding:5px 8px;border-top:1px solid #e6e9f0;font-size:13px', th: 'padding:5px 8px;font-size:11px;text-transform:uppercase;color:#667;text-align:right', big: 'font-size:26px;font-weight:700' };
const td = (v, right = true, extra = '') => `<td style="${css.td};${right ? 'text-align:right;' : ''}${extra}">${v}</td>`;
export const tint = (v, goodUp = true) => (v == null || v === 0 ? '' : `color:${(v > 0) === goodUp ? '#1a7f4b' : '#c0392b'};`);

/** rows: [{label, value, change?, note?}] → an HTML table. */
export function table(head, rows) {
  return `<table style="width:100%;border-collapse:collapse"><tr>${head.map((h, i) => `<th style="${css.th}${i === 0 ? ';text-align:left' : ''}">${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => td(c, i > 0)).join('')}</tr>`).join('')}</table>`;
}
export function layout({ title, sub, headline, sections, footer }) {
  const html = `<div style="${css.body}"><h1 style="${css.h1}">${esc(title)}</h1><div style="${css.small}">${esc(sub)}</div>${headline ?? ''}${sections.map(s => `<h2 style="${css.h2}">${esc(s.h)}</h2>${s.html}`).join('')}<p style="${css.small};margin-top:24px">${footer}</p></div>`;
  const text = [title, sub, '', ...sections.flatMap(s => [s.h.toUpperCase(), s.text ?? s.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), ''])].join('\n');
  return { html, text };
}
export const paras = ps => ps.map(p => `<p style="${css.p}">${Array.isArray(p) ? `<b>${esc(p[0])}.</b> ${esc(p[1])}` : esc(p)}</p>`).join('');
export const parasText = ps => ps.map(p => (Array.isArray(p) ? `${p[0]}. ${p[1]}` : p)).join('\n\n');
export const bigNumber = (label, value, sub) => `<div style="margin:14px 0"><div style="${css.small}">${esc(label)}</div><div style="${css.big}">${esc(value)}</div><div style="${css.small}">${esc(sub)}</div></div>`;
export const FOOTER = 'Numbers come from FRED, the BLS and the Federal Reserve through the Intelligence Quest dashboard. Educational, not investment advice. Figures are first prints and are revised later.';
