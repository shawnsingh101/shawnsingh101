// My changes: edits made in Browse (or from a card while studying) wait here, on this device, until you send them all
// as ONE pull request (one merge, one update of the app). Kept in its own localStorage key, never in progress backups.
import { useSyncExternalStore } from 'react';
import { proposeMany, type BatchFile, type Sent } from './github';

/** A card's lines in a deck file: `oldText` is the block as the app was built, `newText` what it becomes. */
export interface TextEdit { kind: 'text'; key: string; path: string; oldText: string; newText: string; where: string; card?: string; at: string }
/** A fix to a collection entry's facts (Art, Architecture, People…): merged into data/collection-fixes.json by Q-id. */
export interface FactFix { kind: 'fact'; key: string; qid: string; where: string; patch: Record<string, unknown>; before: Record<string, unknown>; at: string }
/** A picture of your own: shrunk on this device, committed under public/uploads/ with the rest. */
export interface Upload { kind: 'upload'; key: string; path: string; dataUrl: string; at: string }
/** A card the app can't change itself (a country, a river, a president…): your note goes to data/fix-requests.md. */
export interface Request { kind: 'request'; key: string; where: string; text: string; at: string }
export type Change = TextEdit | FactFix | Upload | Request;

const KEY = 'geoquest:basket';
const FIXES = 'geo-quest/data/collection-fixes.json', REQUESTS = 'geo-quest/data/fix-requests.md';
export const UPLOADS = 'uploads/'; // where an uploaded picture is served from (public/uploads/ in the repo)

let cache: Change[] | null = null;
const listeners = new Set<() => void>();
function load(): Change[] { if (cache) return cache; try { cache = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { cache = []; } return cache!; }
function save(next: Change[]) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); }
  catch { throw new Error('This device has no room left for more changes (pictures take the most). Send what you have first, then carry on.'); }
  cache = next; listeners.forEach(l => l());
}
export const changes = () => load();
export function useChanges(): Change[] { return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, load); }
const now = () => new Date().toISOString();

/** Keep (or replace) the pending edit of one card block. Writing it back as it was removes it. */
export function putText(e: Omit<TextEdit, 'kind' | 'key' | 'at'>) {
  const key = `text:${e.path}:${e.oldText}`;
  const rest = load().filter(c => c.key !== key);
  save(e.newText === e.oldText ? rest : [...rest, { ...e, kind: 'text', key, at: now() }]);
}
/** The pending edit of a block, if any. */
export const pendingText = (path: string, oldText: string) => load().find((c): c is TextEdit => c.key === `text:${path}:${oldText}`);
export function putFact(f: Omit<FactFix, 'kind' | 'key' | 'at'>) {
  const key = `fact:${f.qid}`;
  const rest = load().filter(c => c.key !== key);
  save(Object.keys(f.patch).length ? [...rest, { ...f, kind: 'fact', key, at: now() }] : rest);
}
export const pendingFact = (qid: string) => load().find((c): c is FactFix => c.key === `fact:${qid}`);
export function putRequest(where: string, text: string) { save([...load(), { kind: 'request', key: `req:${Date.now()}`, where, text, at: now() }]); }
export function addUpload(name: string, dataUrl: string): string {
  const base = name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'picture';
  const file = `${base}-${now().replace(/[-:T]/g, '').slice(0, 14)}.jpg`;
  save([...load(), { kind: 'upload', key: `up:${file}`, path: 'geo-quest/public/' + UPLOADS + file, dataUrl, at: now() }]);
  return UPLOADS + file;
}
export const removeChange = (key: string) => save(load().filter(c => c.key !== key));
export const clearChanges = () => save([]);
/** A picture you uploaded but haven't sent yet: shown from this device until it's live. */
export const localPicture = (url: string | null | undefined) => (url && url.startsWith(UPLOADS) ? load().find((c): c is Upload => c.kind === 'upload' && c.path.endsWith(url))?.dataUrl : undefined);

/** A deck file as it will be once your pending edits are in (Browse shows this). */
export function withPending(path: string, text: string) {
  for (const c of load()) if (c.kind === 'text' && c.path === path) { const at = text.indexOf(c.oldText); if (at >= 0) text = text.slice(0, at) + c.newText + text.slice(at + c.oldText.length); }
  return text;
}

/** collection-fixes.json is written by hand, so an entry is changed in place (or added at the end) rather than the
 *  whole file being re-printed. */
export function mergeFix(text: string, qid: string, patch: Record<string, unknown>) {
  const at = text.indexOf(`\n "${qid}": {`);
  if (at < 0) { const end = text.lastIndexOf('}'); return text.slice(0, end).replace(/\s*$/, '') + `,\n "${qid}": ${JSON.stringify(patch)}\n}\n`; }
  const start = text.indexOf('{', at);
  let depth = 0, inStr = false, i = start;
  for (; i < text.length; i++) {
    const ch = text[i];
    if (inStr) { if (ch === '\\') i++; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true; else if (ch === '{') depth++; else if (ch === '}' && --depth === 0) break;
  }
  const merged = { ...JSON.parse(text.slice(start, i + 1)), ...patch };
  return text.slice(0, start) + JSON.stringify(merged) + text.slice(i + 1);
}

const block = (s: string) => '```markdown\n' + s + '\n```';
/** Send everything as one pull request. Pictures no edit uses any more are left out. */
export async function sendAll(why: string): Promise<Sent> {
  const all = load();
  const text = all.filter((c): c is TextEdit => c.kind === 'text'), facts = all.filter((c): c is FactFix => c.kind === 'fact'), reqs = all.filter((c): c is Request => c.kind === 'request');
  const used = JSON.stringify([...text.map(t => t.newText), ...facts.map(f => f.patch)]);
  const ups = all.filter((c): c is Upload => c.kind === 'upload' && used.includes(c.path.replace('geo-quest/public/', '')));
  const files: BatchFile[] = [];
  for (const path of [...new Set(text.map(t => t.path))]) files.push({ path, apply: current => {
    if (current === null) throw new Error(`${path} isn't on GitHub any more.`);
    for (const t of text.filter(x => x.path === path)) {
      const at = current.indexOf(t.oldText);
      if (at < 0) throw new Error(`“${t.where}” has changed on GitHub since this version of the app. Remove that change (or reload once the latest update is live), then send again.`);
      current = current.slice(0, at) + t.newText + current.slice(at + t.oldText.length);
    }
    return current;
  } });
  if (facts.length) files.push({ path: FIXES, apply: current => facts.reduce((t, f) => mergeFix(t, f.qid, f.patch), current ?? '{\n}\n') });
  if (reqs.length) files.push({ path: REQUESTS, apply: current => (current ?? '# Fix requests\n\nCards the app can\'t edit itself (places, presidents, built decks): notes sent from the app, for the next Claude session to act on. Delete a line once it\'s done.\n') + reqs.map(r => `\n- **${r.where}** (${r.at.slice(0, 10)}): ${r.text.replace(/\s+/g, ' ')}`).join('') + '\n' });
  for (const u of ups) files.push({ path: u.path, base64: u.dataUrl.split(',')[1] });
  if (!files.length) throw new Error('Nothing to send yet.');
  const n = text.length + facts.length + reqs.length;
  const title = n === 1 ? `Edit: ${(text[0] ?? facts[0] ?? reqs[0]).where}` : `Edits: ${n} cards (${[...new Set([...text, ...facts, ...reqs].map(c => c.where.split(' › ')[0]))].slice(0, 3).join(', ')})`;
  const body = [why.trim() && `**Why:** ${why.trim()}`,
    ...text.map(t => `### ${t.where}\n\`${t.path}\`\n\n**Before**\n${block(t.oldText)}\n**After**\n${block(t.newText)}`),
    ...facts.map(f => `### ${f.where}\nFacts for ${f.qid} in \`data/collection-fixes.json\`:\n${Object.entries(f.patch).map(([k, v]) => `- **${k}**: ${JSON.stringify(f.before[k] ?? null)} → ${JSON.stringify(v)}`).join('\n')}`),
    ...reqs.map(r => `### Request: ${r.where}\n${r.text}`),
    ...(ups.length ? [`### Pictures\n${ups.map(u => `- \`${u.path}\``).join('\n')}\n\nThe repository is public: these pictures can be seen by anyone once merged.`] : []),
    '_Sent from Intelligence Quest (Browse › Send all). The audit runs on this pull request; merge it when it passes._'].filter(Boolean).join('\n\n');
  const sent = await proposeMany({ files, title, body });
  clearChanges();
  return sent;
}
