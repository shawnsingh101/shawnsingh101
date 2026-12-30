import { useState } from 'react';
import { GROUPS, groupsShownIn, nodeId, parseNode, placesIn, slotOf, groupById, LAYER_NOUN, childSections, sectionAndDescendants, SECTION_PARENT, sectionChain, cardsForNode, face } from '../cards';
import { DECKS, ERAS, NOTE_SUBJECTS, LIVE, EQUATIONS, HISTORY_SHELF_NAMES, deckText, repoPath, type Deck } from '../notes';
import { Builder } from '../components/Builder';
import { Popup } from '../components/Settings';
import { TokenSetup } from '../components/EditCard';
import { getToken, proposeChange, type Sent } from '../github';
import { activeNodes, buildQueue, isUnlocked, learnMore, nodeStats, reloadApp, removeDeviceDecks, update, useProgress } from '../srs';
import { makeQuiz, scopeGroups, type Scope } from '../quiz';
import { sounds } from '../sound';
import { Icon, type IconName } from '../components/Icons';
import { AutoButton } from '../components/AutoButton';
import type { QuizSpec } from '../components/Study';
import type { Dataset } from '../types';
import { COLLECTION_SUBJECTS } from '../collections';
import { GeoTime } from '../components/GeoTime';
import { PeriodicPanel } from '../components/PeriodicTable';
import { HindiAlphabetPanel } from '../components/HindiAlphabet';
import { HindiNumbersPanel } from '../components/HindiNumbers';
import { HindiVerbsPanel } from '../components/HindiVerbs';
import { HindiSpeakingPanel } from '../components/HindiSpeaking';
import { HindiProgressPanel } from '../components/HindiProgress';
import { VocabCountPanel } from '../components/VocabCount';
import { BudgetChart } from '../components/Budget';
import { BlackjackPanel } from '../components/Blackjack';
import { PolicyMap } from '../components/PolicyMap';
import { SUBJECTS, DISTRICTS, SHORT, isGeography } from '../subjects';
import { Search } from '../components/Search';
import { LessonReader } from '../components/Lesson';
import { StudyBar, HowItWorks } from './Home';
import { DISTRICT_BANNERS, SUBJECT_BANNERS } from '../banners';
import { commonsUrl } from '../data';
import { Cover } from '../components/Cover';
import { SkillTree, thinkerSummary, TREE_SUBJECTS } from '../components/SkillTree';
import { ThinkerPhoto } from '../components/ThinkerPhoto';
import { faceTitle, thinkerOfDeck } from '../philosophyTree';
import { Rich } from '../components/Code';
import { EquationPanel } from '../components/EquationDef';
import { equationDef } from '../equations';
import type { CardRef } from '../cards';

/** A philosopher's deck shows its thinker's photo in the Library instead of an icon. */
const DECK_BY_GROUP = new Map(DECKS.map(d => ['n-' + d.id, d]));
function philosopherOf(groupId: string) { const d = DECK_BY_GROUP.get(groupId); if (!d || (d.subject !== 'Philosophy' && !d.shelves.includes('Philosophy'))) return null; const t = thinkerOfDeck(d.title, d.path); return t ? { wiki: faceTitle(t), name: t.label } : null; }

type StartAuto = (spec: { nodes?: string[]; cards?: CardRef[]; quiz?: QuizSpec }) => void;
export function NodeSheet({ ds, node, onClose, startQuiz, startStudy, startAuto, onSwitch }: { onSwitch?: (n: string) => void; ds: Dataset; node: string; onClose: () => void; startQuiz: (q: QuizSpec) => void; startStudy: (nodes?: string[]) => void; startAuto: StartAuto }) {
  const p = useProgress();
  const { groupId, topic } = parseNode(node);
  const g = groupById(groupId);
  const slot = slotOf(node);
  const s = nodeStats(ds, p, node);
  const active = p.active.includes(node);
  const unlocked = isUnlocked(ds, p, node);
  const [reading, setReading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const deck = groupId.startsWith('n-') ? DECKS.find(d => 'n-' + d.id === groupId) : undefined;
  const who = deck ? thinkerSummary(node) : null;
  const toggle = () => {
    update(x => { x.active = x.active.includes(node) ? x.active.filter(a => a !== node) : [...x.active, node]; });
    if (p.settings.sound && !active) sounds.level();
  };
  const study = () => { if (!active) toggle(); else if (!s.due && !buildQueue(ds, p, [node]).fresh.length && s.started < s.total) learnMore(10); startStudy([node]); };
  return (
    <div className="sheet" role="dialog">
      {reading && g.lesson && <LessonReader title={g.name} text={g.lesson} secplus={g.secplus} anchors={g.anchors} onClose={() => setReading(false)} onStudy={unlocked ? study : undefined} />}
      <button className="btn ghost close icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
      {who ? <>
        <div className="node-head"><ThinkerPhoto wiki={who.wiki} name={who.label} size={72} className="st-card-photo" icon={who.icon} /><div><h2>{g.name}</h2><p className="muted">{slot.name}</p>
          <div className="node-sub"><span className="st-pill" style={{ background: who.color }}>{who.branch}</span><span className="muted small">{who.era}</span></div></div></div>
        {(who.from || who.also.length > 0) && <p className="muted small">{who.from && <>Came from {who.from}. </>}{who.also.length > 0 && <>Also shaped by {who.also.join(', ')}.</>}</p>}
        {who.decks.length > 1 && onSwitch && <div className="node-sibs">{who.decks.map(d => <button key={d.node} className={'chip' + (d.node === node ? ' on' : '')} onClick={() => onSwitch(d.node)}>{d.title.replace(/^[^:]*:\s*/, '')}</button>)}</div>}
      </> : <div className="node-head"><span className="node-icon"><Icon name={slot.icon} size={22} /></span><div><h2>{g.name}</h2><p className="muted">{slot.name}</p></div></div>}
      <div className="node-stats">
        <div><b>{s.started}</b><span>started</span></div>
        <div><b>{s.known}</b><span>known</span></div>
        <div><b>{s.mastered}</b><span>mastered</span></div>
        <div><b>{s.due}</b><span>due</span></div>
      </div>
      <div className="mini-bar"><i style={{ width: `${(s.known / s.total) * 100}%` }} /><em style={{ width: `${(s.mastered / s.total) * 100}%` }} /></div>
      <p className="muted small">{s.total} cards · {[...new Set(placesIn(ds, groupId).map(c => c.name))].join(' · ')}</p>
      {!unlocked && <p className="note"><Icon name="lock" size={15} /> {g.requires ? `Know half of “${groupById(parseNode(g.requires).groupId).name}” to unlock this` : `Know half of ${g.name}'s ${g.topics[0].name.toLowerCase()} to unlock this`} (or turn skill locks off in Settings). You can still practise it as a quiz.</p>}
      <div className="sheet-actions">
        {/* Two verbs everywhere: Study (adds the deck and starts; if nothing is waiting, it brings in new cards) and Quiz. */}
        {/* A deck with a lesson: read it first (it's the primary button until you've started the cards). */}
        {g.lesson && <button className={'btn' + (s.started ? '' : ' primary')} onClick={() => setReading(true)}><Icon name="book" /> Read the lesson</button>}
        {unlocked && <button className={'btn' + (g.lesson && !s.started ? '' : ' primary')} onClick={study}><Icon name="play" /> Study</button>}
        <button className="btn" onClick={() => startQuiz(makeQuiz(ds, `grp:${groupId}`, [topic], 'all'))}><Icon name="target" /> Quiz</button>
        {unlocked && <AutoButton ds={ds} nodes={[node]} className="btn" onStart={() => startAuto({ nodes: [node] })} />}
        {unlocked && active && <button className="btn ghost" onClick={toggle}>Stop learning</button>}
      </div>
      {deck && deckText(deck) !== null && <div className="sheet-actions">
        <button className="btn small" onClick={() => setBuilding(true)}><Icon name="plus" size={15} /> Add cards</button>
        {deck.device && <button className="btn small" onClick={() => setPublishing(true)}><Icon name="save" size={15} /> Publish to GitHub</button>}
        {deck.device && <button className="btn small ghost" onClick={() => { if (confirm(`Delete “${deck.title}” from this device? Its cards and your progress on them go too. (A backup made earlier still has it.)`)) { removeDeviceDecks([deck.file]); reloadApp(); } }}>Delete</button>}
      </div>}
      {deck?.device && <p className="muted small"><Icon name="lock" size={14} /> Kept on this device only, and in your backups.</p>}
      {building && deck && <Builder deckId={deck.id} onClose={() => setBuilding(false)} />}
      {publishing && deck && <Publish deck={deck} onClose={() => setPublishing(false)} />}
      {/* An equation's page (Equations › …): its formula, symbols and worked example. */}
      {groupId.startsWith('eq-') && equationDef(g.name) ? <EquationPanel def={equationDef(g.name)!} showFormula /> : <>
      {/* A deck's intro: one line for most decks; for a book's notes, its summary page (read any time, never reviewed). */}
      {g.note && (g.note.includes('\n')
        ? <details className="deck-summary" open><summary>Summary</summary>{g.note.split('\n').map((l, i) => <p key={i}>{l}</p>)}</details>
        : <p className="muted small"><Rich before={g.note} /></p>)}</>}
    </div>
  );
}

/** Publish a device deck: it goes to GitHub as a new deck file. Once merged, the repo's copy takes over (same cards,
 *  same progress) and this device's copy is removed. */
function Publish({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const [tokenOk, setTokenOk] = useState(!!getToken());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const go = async () => {
    setBusy(true); setErr(null);
    try {
      const text = deckText(deck)!;
      setSent(await proposeChange({ path: repoPath(deck.file), title: `New deck: ${deck.subject} › ${deck.title}`,
        body: `**File:** \`${repoPath(deck.file)}\`\n\nA deck made in Intelligence Quest and kept on one device, now published (${deck.cards.length} cards). Progress carries over: the card ids are the same.\n\n_The audit runs on this pull request; merge it when it passes._`,
        apply: current => { if (current !== null) throw new Error('A deck file with this name is already on GitHub.'); return text; } }));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Popup title="Publish to GitHub" onClose={onClose}>
      {sent ? <div className="edit-sent">
        <p><Icon name="check" size={18} /> Sent as pull request <a href={sent.url} target="_blank" rel="noreferrer">#{sent.number}</a>.</p>
        <p className="muted small">Merge it when the check is green. A few minutes later the deck comes from GitHub, and this device's copy is removed by itself; your progress stays.</p>
        <button className="btn primary" onClick={onClose}>Done</button>
      </div> : <>
        <p>“{deck.title}” ({deck.cards.length} cards) goes to GitHub as a new deck, as a pull request for you to merge. Then it's on every device and can be improved like any other deck.</p>
        <p className="muted small">The repository is public: once merged, anyone can see these cards.</p>
        {!tokenOk ? <TokenSetup onDone={() => setTokenOk(true)} /> : <div className="row edit-actions"><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy} onClick={go}>{busy ? 'Sending…' : 'Publish'}</button></div>}
        {err && <p className="token-err">{err}</p>}
      </>}
    </Popup>
  );
}

/** "3 works", "1 work", "1 country" */
const countOf = (n: number, plural: string) => `${n} ${n !== 1 ? plural : plural.replace(/ies$/, 'y').replace(/(ches|shes|sses|xes)$/, m => m.slice(0, -2)).replace(/([^s])s$/, '$1')}`;
const SECTION_ICON: Record<string, IconName> = { 'Oceans & Seas': 'wave', Rivers: 'river', Lakes: 'drop', China: 'map', 'United States': 'capitol', Territories: 'pin', 'World Heritage': 'temple', Mountains: 'mountain', Deserts: 'sun', 'Physical geography': 'mountain', 'Interstate Highways': 'road' };
const OPEN_KEY = 'geoquest:tree-open2'; // v2: the set holds sections flipped from their default (see section())
const secKey = (sec: string) => 'sec-' + sec.replace(/\W/g, '');

const SUBJECT_KEY = 'geoquest:subject';

export function Tree({ ds, startQuiz, startStudy, startAuto, startCards, goDashboard, goBrowse }: { ds: Dataset; startQuiz: (q: QuizSpec) => void; startStudy: (nodes?: string[]) => void; startAuto: StartAuto; startCards: (cards: CardRef[]) => void; goDashboard?: () => void; goBrowse?: () => void }) {
  const p = useProgress();
  const [builder, setBuilder] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [philoView, setPhiloView] = useState<'tree' | 'list'>(() => { try { return localStorage.getItem('geoquest:philoview') === 'list' ? 'list' : 'tree'; } catch { return 'tree'; } });
  const setPhiloViewSaved = (v: 'tree' | 'list') => { setPhiloView(v); try { localStorage.setItem('geoquest:philoview', v); } catch { /* ignore */ } };
  // Library → subject: which subject's tree is open (remembered per device; none = the Library itself).
  const [subjectId, setSubjectId] = useState<string | null>(() => { try { return localStorage.getItem(SUBJECT_KEY); } catch { return null; } });
  const openSubject = (id: string | null) => { setSubjectId(id); try { if (id) localStorage.setItem(SUBJECT_KEY, id); else localStorage.removeItem(SUBJECT_KEY); } catch { /* ignore */ } window.scrollTo({ top: 0 }); };
  const subject = SUBJECTS.find(s => s.id === subjectId) ?? null;
  // Which sections are expanded: remembered per device; by default the ones you're learning in (and their parents).
  const [open, setOpen] = useState<Set<string>>(() => {
    try { const v = localStorage.getItem(OPEN_KEY); if (v) return new Set(JSON.parse(v)); } catch { /* ignore */ }
    const s = new Set<string>();
    for (const n of p.active) { let sec: string | undefined = groupById(parseNode(n).groupId)?.section; while (sec) { if (isGeography(sec)) s.add(sec); sec = SECTION_PARENT[sec]; } }
    return s;
  });
  const setOpenSaved = (next: Set<string>) => { setOpen(next); try { localStorage.setItem(OPEN_KEY, JSON.stringify([...next])); } catch { /* ignore */ } };
  const toggleSection = (sec: string) => { const n = new Set(open); if (n.has(sec)) n.delete(sec); else n.add(sec); setOpenSaved(n); };
  const jump = (sec: string) => {
    if (!open.has(sec)) setOpenSaved(new Set([...open, sec]));
    setTimeout(() => document.getElementById(secKey(sec))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  // Plain render functions (not components defined in a component), so React doesn't rebuild the tree on every update.
  const skill = (id: string, t: { id: string; name: string; icon: IconName }) => {
    const st = nodeStats(ds, p, id);
    const unlocked = isUnlocked(ds, p, id);
    const active = p.active.includes(id);
    const pct = st.total ? st.known / st.total : 0;
    const done = st.total > 0 && st.mastered === st.total;
    return (
      <button key={id} className={'skill' + (active ? ' active' : '') + (done ? ' done' : '') + (unlocked ? '' : ' locked')} onClick={() => setSel(id)}>
        <span className="ring-wrap">
          <svg viewBox="0 0 36 36" className="ring"><circle cx="18" cy="18" r="15" className="track" /><circle cx="18" cy="18" r="15" className="val" style={{ strokeDasharray: `${pct * 94.2} 94.2` }} /></svg>
          <Icon name={unlocked ? t.icon : 'lock'} size={15} />
        </span>
        <span className="label">{t.name}</span>
        <span className="skill-meta">
          {active && <i className="learning-dot" title="Learning" />}
          {st.due > 0 && <b className="due-pill">{st.due} due</b>}
          <small>{st.known}/{st.total}</small>
        </span>
      </button>
    );
  };

  /** A deck with one skill (every note deck and collection): one row, not a box with a single button inside. */
  const deckRow = (g: (typeof GROUPS)[number], sec: string, from?: string) => {
    const id = nodeId(g.id, g.topics[0].id), st = nodeStats(ds, p, id), active = p.active.includes(id), locked = !isUnlocked(ds, p, id), face = g.layer === 'note' ? philosopherOf(g.id) : null;
    // Where else this deck lives. In History, name the country or topic ("History of Japan"), not its shelf ("Asian history").
    const chain = sectionChain(g.section), elsewhere = from ?? (g.section !== sec ? (HISTORY_SHELF_NAMES.has(chain[1]) ? chain[2] : chain[1]) ?? g.section : null);
    return (
      <button key={g.id} className={'deck-row' + (active ? ' active' : '') + (locked ? ' locked' : '')} onClick={() => setSel(id)} title={locked ? 'Unlocks once you know half of the deck before it' : undefined}>
        <span className="ring-wrap">
          <svg viewBox="0 0 36 36" className="ring"><circle cx="18" cy="18" r="15" className="track" /><circle cx="18" cy="18" r="15" className="val" style={{ strokeDasharray: `${(st.total ? st.known / st.total : 0) * 94.2} 94.2` }} /></svg>
          {face && !locked ? <ThinkerPhoto wiki={face.wiki} name={face.name} size={20} className="row-face" /> : <Icon name={locked ? 'lock' : g.topics[0].icon} size={15} />}
        </span>
        <span className="grow"><b>{g.name}</b>{(g.sub || elsewhere) && <small className="muted from">{g.sub ?? elsewhere}</small>}</span>
        <span className="skill-meta">
          {active && <i className="learning-dot" title="Learning" />}
          {st.due > 0 && <b className="due-pill">{st.due} due</b>}
          <small>{st.known}/{st.total}</small>
        </span>
      </button>
    );
  };

  /** One section: its own groups, then the places inside it studied in depth (each a section of its own). */
  const section = (sec: string, depth: number): JSX.Element => {
    const groups = groupsShownIn(sec);
    const all = [...new Set(sectionAndDescendants(sec).flatMap(x => groupsShownIn(x)))];
    const nodes = all.flatMap(g => g.topics.map(t => nodeId(g.id, t.id)));
    const tot = nodes.reduce((a, n) => { const st = nodeStats(ds, p, n); return { known: a.known + st.known, total: a.total + st.total, due: a.due + st.due }; }, { known: 0, total: 0, due: 0 });
    const learning = nodes.filter(n => p.active.includes(n)).length;
    const geo = subject?.id === 'geography';
    // A small sub-section (one or two decks, under 30 cards, nothing inside) isn't worth a fold of its own: its decks are
    // listed here, labelled with where they sit (By place › New York › New York City). It gets its fold back by itself
    // once it grows: a third deck, 30 cards, or a sub-folder.
    const small = (k: string) => {
      if (geo || childSections(k).length) return false;
      const gs = groupsShownIn(k);
      return gs.length <= 2 && gs.reduce((n, g) => n + nodeStats(ds, p, nodeId(g.id, g.topics[0].id)).total, 0) < 30;
    };
    // A subject's top level is its outline, so it's all folds or all rows, never a mix: Life's three domains (Bacteria ·
    // Archaea · Eukaryotes) stay three folds even while two of them hold one small deck.
    const mixedTop = depth === 0 && childSections(sec).some(k => !small(k));
    const tiny = (k: string) => !mixedTop && small(k);
    const kids = childSections(sec).filter(k => !tiny(k));
    const inlined = childSections(sec).filter(tiny).flatMap(k => groupsShownIn(k).map(g => ({ g, from: k })));
    // Study: every deck in this section and below it (all of History of China, all prehistory…), one session. In
    // Geography it follows the quiz's rule (a continent's countries, not every US county inside it) and takes the first
    // skill of each group (the places, not capitals/flags, which unlock later).
    const branch = (geo ? scopeGroups(`sec:${sec}`) : all).map(g => nodeId(g.id, g.topics[0].id)).filter(n => isUnlocked(ds, p, n));
    const branchOn = branch.filter(n => p.active.includes(n));
    const studyAll = () => { update(x => { x.active = [...new Set([...x.active, ...branch])]; }); startStudy(branch); };
    // Open by default: a notes subject's first level (History of China), not deeper folds or the By era lens, so a
    // subject page stays short; Geography starts closed. `open` holds the sections you've flipped from their default.
    // A fold that is its parent's only fold opens with it (Games › Casino games › Blackjack; Policy › Technology ›
    // AI policy › United States), so a chain of single folders doesn't hide the decks at the end of it.
    // A subject with a single outline section opens one level deeper too (Games › Casino games › Blackjack and Craps).
    const folds = (k: string) => childSections(k).filter(x => !/^By /.test(x)).length;
    const onlyChild = depth >= 2 && (folds(SECTION_PARENT[sec] ?? '') === 1 || (depth === 2 && folds(sectionChain(sec)[0]) === 1));
    const byDefault = !geo && (depth <= 1 || onlyChild) && !/^By (era|exam objective|book chapter|CRS policy area)/.test(sec) && !HISTORY_SHELF_NAMES.has(sec) && !sec.startsWith('History: '); // lenses and History's shelves start closed
    const isOpen = open.has(sec) ? !byDefault : byDefault;
    const bare = !geo && depth === 0; // a notes subject's own section: the page title already names it
    return (
      <section key={sec} id={secKey(sec)} className={(bare ? 'bare' : depth ? 'subsection' : 'continent') + (isOpen || bare ? ' open' : '')}>
        {!bare && <button className="section-row" onClick={() => toggleSection(sec)} aria-expanded={isOpen}>
          <span className="node-icon"><Icon name={SECTION_ICON[sec] ?? (!geo ? 'book' : depth ? 'map' : 'globe')} /></span>
          <span className="grow">
            <b>{sec}</b>
            <span className="section-sub">{all.length > 1 ? `${all.length} ${geo ? 'groups' : 'decks'} · ` : ''}{tot.known}/{tot.total} known{learning ? ` · ${learning} learning` : ''}{tot.due ? ` · ${tot.due} due` : ''}</span>
            <span className="mini-bar"><i style={{ width: `${(tot.known / Math.max(1, tot.total)) * 100}%` }} /></span>
          </span>
          <span className={'chev' + (isOpen ? ' up' : '')}>›</span>
        </button>}
        {(isOpen || bare) && <div className="section-body">
          {branch.length > 0 && <div className="section-actions">
            <button className="btn small primary" onClick={studyAll}><Icon name="play" size={15} /> Study{branch.length > 1 ? ` all ${branch.length}` : ''}</button>
            <button className="btn small" onClick={() => startQuiz(makeQuiz(ds, (all.length === 1 ? `grp:${groups[0].id}` : `sec:${sec}`) as Scope, [(groups[0] ?? all[0]).topics[0].id], 25))}>
              <Icon name="target" size={15} /> Quiz
            </button>
            <AutoButton ds={ds} nodes={branch} onStart={() => startAuto({ nodes: branch })} />
            {branchOn.length > 0 && <button className="btn small ghost" onClick={() => update(x => { x.active = x.active.filter(a => !branch.includes(a)); })}>Stop{branchOn.length > 1 ? ' all' : ''}</button>}
          </div>}
          {ERAS.some(e => sec.startsWith(e.section)) ? <p className="muted small">Every deck from this era ({ERAS.find(e => sec.startsWith(e.section))!.span}), wherever it happened. Each is also in its own country's history; progress is shared.</p>
            : sec.startsWith('By era') ? <p className="muted small">The same decks again, by world era instead of by country.</p>
            : groups.length === 1 && groups[0].note && sec !== LIVE && <p className="muted small"><Rich before={groups[0].note.split('\n')[0]} /></p>}
          {(groups.some(g => g.topics.length === 1) || inlined.length > 0) && <div className="deck-rows">
            {groups.filter(g => g.topics.length === 1).map(g => deckRow(g, sec))}
            {inlined.map(({ g, from }) => deckRow(g, sec, from))}
          </div>}
          {groups.some(g => g.topics.length > 1) && <div className="groups">
            {groups.filter(g => g.topics.length > 1).map(g => (
              <div key={g.id} className="group">
                <div className="group-head"><b>{g.name}</b><small>{countOf(placesIn(ds, g.id).length, g.nouns ?? LAYER_NOUN[g.layer])}</small></div>
                <div className="skills">{g.topics.filter(t => nodeStats(ds, p, nodeId(g.id, t.id)).total > 0).map(t => skill(nodeId(g.id, t.id), t))}</div>
              </div>
            ))}
          </div>}
          {kids.length > 0 && <div className="in-depth">
            <h4 className="muted small">{geo ? 'In depth' : 'Topics'}</h4>
            {kids.map(k => section(k, depth + 1))}
          </div>}
        </div>}
      </section>
    );
  };

  const statsOf = (secs: string[]) => {
    const nodes = secs.flatMap(sectionAndDescendants).flatMap(x => GROUPS.filter(g => g.section === x)).flatMap(g => g.topics.map(t => nodeId(g.id, t.id)));
    return nodes.reduce((a, n) => { const st = nodeStats(ds, p, n); return { known: a.known + st.known, total: a.total + st.total, due: a.due + st.due, learning: a.learning + (p.active.includes(n) ? 1 : 0) }; }, { known: 0, total: 0, due: 0, learning: 0 });
  };

  // The Library's front page: subjects in districts, and the three decks with the most reviews waiting.
  const [district, setDistrict] = useState('All');
  const withStats = SUBJECTS.map(sub => ({ sub, st: statsOf(sub.sections()) }));
  const listed = new Set(DISTRICTS.flatMap(d => d.subjects));
  const lens = (s: { sub: { name: string } }) => s.sub.name === LIVE || s.sub.name === EQUATIONS;
  const districts = [...DISTRICTS.map(d => ({ ...d, items: d.subjects.map(n => withStats.find(x => x.sub.name === n)).filter((x): x is (typeof withStats)[number] => !!x && x.st.total > 0) })),
    { id: 'more', name: 'More', tagline: 'Everything else', hue: '#6b7286', subjects: [] as string[], items: withStats.filter(x => !listed.has(x.sub.name) && !lens(x)) }]
    .filter(d => d.items.length).map(d => ({ ...d, cards: d.items.reduce((n, x) => n + x.st.total, 0) }));
  const alwaysOn = withStats.filter(lens);
  const resume = activeNodes(p).map(n => ({ node: n, st: nodeStats(ds, p, n) })).filter(x => x.st.due > 0).sort((a, b) => b.st.due - a.st.due).slice(0, 3).map(({ node, st }) => {
    const g = groupById(parseNode(node).groupId);
    return { node, name: g.name, where: sectionChain(g.section).slice(0, 2).join(' › '), due: st.due, pct: Math.round((st.known / Math.max(1, st.total)) * 100) };
  });

  if (!subject) return (
    <div className="tree library">
      <h1>Library</h1>
      <StudyBar ds={ds} onStudy={() => startStudy()} />
      <HowItWorks />
      <p className="muted">Everything you're learning, by subject. Reviews from all of them come together under <b>Start studying</b> above.</p>
      <Search ds={ds} startCards={startCards} startQuiz={startQuiz} />
      <div className="row library-actions"><button className="btn small" onClick={() => setBuilder(true)}><Icon name="plus" size={15} /> New cards or deck</button>
        {goBrowse && <button className="btn small" onClick={goBrowse} title="Every deck and card in one place, to look through and fix"><Icon name="pencil" size={15} /> Browse and edit</button>}</div>
      {builder && <Builder onClose={() => setBuilder(false)} />}
      {resume.length > 0 && <section className="resume">
        <h2>Pick up where you left off</h2>
        <div className="resume-row">{resume.map(r => (
          <button key={r.node} className="resume-card" onClick={() => setSel(r.node)}>
            <span className="resume-ring" style={{ background: `conic-gradient(var(--accent) ${r.pct}%, color-mix(in srgb, var(--bg) 25%, transparent) 0)` }}><i>{r.pct}%</i></span>
            <span className="grow"><b>{r.name}</b><small>{r.where} · {r.due} due</small></span>
          </button>))}</div>
      </section>}
      <div className="district-chips" role="tablist" aria-label="Districts">
        {['All', ...districts.map(d => d.name)].map(n => <button key={n} role="tab" aria-selected={district === n} className={'chip' + (district === n ? ' on' : '')} onClick={() => setDistrict(n)}>{n}</button>)}
      </div>
      {districts.filter(d => district === 'All' || district === d.name).map(d => (
        <section key={d.id} className="district" style={{ ['--d' as string]: d.hue }}>
          <Cover id={d.id} def={DISTRICT_BANNERS[d.id]} color={d.hue}><h2>{d.name}</h2><span className="tagline">{d.tagline}</span><span className="count">{d.cards.toLocaleString('en-US')} cards</span></Cover>
          <div className="district-tiles">{d.items.map(({ sub, st }) => (
            <button key={sub.id} className={'dtile' + (st.total >= 1000 ? ' big' : '')} onClick={() => openSubject(sub.id)}>
              <span className="dtile-top"><span className="dtile-mark"><Icon name={sub.icon} size={18} /></span>{st.due > 0 && <b className="due-pill">{st.due} due</b>}</span>
              <b className="dtile-name">{sub.name}</b>
              <small className="dtile-blurb">{SHORT[sub.name] ?? sub.blurb.split(/[:.]/)[0].slice(0, 70)}</small>
              <span className="dtile-foot"><span className="mini-bar"><i style={{ width: `${(st.known / Math.max(1, st.total)) * 100}%` }} /></span>
                <small>{st.total.toLocaleString('en-US')} cards{st.known ? ` · ${st.known.toLocaleString('en-US')} known` : ''}{st.learning ? ` · ${st.learning} learning` : ''}</small></span>
            </button>))}</div>
        </section>))}
      {district === 'All' && <section className="always-on"><span className="muted small">Always on</span>
        {alwaysOn.map(({ sub, st }) => <button key={sub.id} className="chip" onClick={() => openSubject(sub.id)}>{sub.name}{st.due ? ` · ${st.due} due` : ''}</button>)}
        {goDashboard && <button className="chip" onClick={goDashboard}>Dashboard · markets and rates</button>}
      </section>}
      <p className="muted small">New subjects come from note decks (plain files in <code>geo-quest/decks/</code>) and collections (lists in <code>geo-quest/collections/</code>); each folder has a README.</p>
      {sel && <NodeSheet ds={ds} node={sel} onSwitch={setSel} onClose={() => setSel(null)} startQuiz={q => { setSel(null); startQuiz(q); }} startStudy={n => { setSel(null); startStudy(n); }} startAuto={x => { setSel(null); startAuto(x); }} />}
    </div>
  );

  const top = subject.sections();
  const hasTree = TREE_SUBJECTS.includes(subject.name), treeView = hasTree && philoView === 'tree';
  const isGeo = subject.id === 'geography';
  return (
    <div className="tree">
      <button className="crumb back" onClick={() => openSubject(null)}>‹ Library</button>
      {(() => { const dist = DISTRICTS.find(d => d.subjects.includes(subject.name)); const def = SUBJECT_BANNERS[subject.name] ?? (dist ? DISTRICT_BANNERS[dist.id] : undefined);
        return <Cover id={'subj-' + subject.name} def={def} color={dist?.hue ?? '#6b4fd0'} bleed><h2>{subject.name}</h2>{SHORT[subject.name] && <span className="tagline">{SHORT[subject.name]}</span>}</Cover>; })()}
      <StudyBar ds={ds} onStudy={() => startStudy()} />
      {isGeo
        ? <p className="muted">Tap a skill to study or quiz it, or <b>Study</b> a whole region at once. <b>Capitals</b> and <b>Flags</b> unlock once you know half of a region's places{p.settings.locks ? '' : ' (locks are currently off)'}. Countries and states you can study in depth sit inside their continent, under <b>In depth</b>.</p>
        : <p className="muted">Tap a deck, or <b>Study</b> a whole section at once. {subject.name === EQUATIONS ? <>Every equation from every course, each gathering its cards from wherever they are: how it's derived, the formula, what moves it, its graph. Open one to see what every symbol means and a worked example.</> : subject.name === 'Cybersecurity' ? <>Every deck starts with a short <b>lesson</b>: open a deck and tap <b>Read the lesson</b>, then study its cards. Diagrams step through who sends what to whom. Also listed by Security+ exam objective and by chapter of the study guide.</> : subject.name === 'Government' ? <>Organized by country, starting with the United States. Most decks open with a short <b>lesson</b>. New kinds of cards here: <b>parts</b> cards, where you recall a short list or process one part at a time and get partial credit; maps that ask which State Department bureau covers a country or light up an alliance's members; and org charts with one box to fill in. Cards marked “as of” are checked every Wednesday.</> : subject.name === LIVE ? <>Ongoing stories, each filed in its own subject too. Every Wednesday the Wikipedia articles they follow are checked: up to two new cards a week, and updates to the cards marked “as of”, arrive as a pull request for you to approve.</> : subject.name === 'Policy' ? <>What governments decide, filed in one set of buckets that works for any country (the map below). Each topic goes country by country, then federal, state and local. Cards marked “as of” are checked every Wednesday.</> : subject.name === 'Religion' ? <>Sikhism follows the Guru Granth Sahib in its own order, starting with how it is built and Japji Sahib. Every quoted line comes in three lines: the <b>Gurmukhi</b>, a <b>transliteration</b> and the <b>English</b>, with its ang; lines from the Dasam Granth, a separate book, are shown in purple. Open a deck and tap <b>Read the lesson</b> first.</> : subject.name === 'Games' ? <>Blackjack starts with the strategy chart: practice it with <b>Deal me a hand</b> below, then study the cards. Craps opens with a lesson on how a round works.</> : subject.name === 'Earth history' ? <>The cards are made from the same data as the chart (<code>src/geotime.ts</code>), so they always agree.</> : COLLECTION_SUBJECTS.includes(subject.name) && NOTE_SUBJECTS.includes(subject.name) ? <>Lists of buildings or works come from <code>geo-quest/collections/{subject.name}/</code> (facts and pictures from Wikidata); the other decks from <code>geo-quest/decks/{subject.name}/</code>.</> : COLLECTION_SUBJECTS.includes(subject.name) ? <>Each deck is a list in <code>geo-quest/collections/{subject.name}/</code>; add a work by its Wikipedia title and the facts and picture are filled in from Wikidata.</> : <>These cards come from the note files in <code>geo-quest/decks/{subject.name}/</code>.</>}</p>}
      {subject.name === 'Earth history' && <GeoTime />}
      {subject.name === 'Science' && (() => {
        const cards = GROUPS.flatMap(g => g.topics.flatMap(t => cardsForNode(ds, nodeId(g.id, t.id)))).filter(c => face(c).table);
        return <PeriodicPanel count={cards.length} onQuiz={() => startQuiz({ key: 'periodic-table', title: 'Periodic table', draw: () => [...cards].sort(() => Math.random() - 0.5).slice(0, 10) })} />;
      })()}
      {subject.name === 'Languages' && <><HindiProgressPanel /><VocabCountPanel /><HindiAlphabetPanel /><HindiNumbersPanel /><HindiVerbsPanel /><HindiSpeakingPanel /></>}
      {subject.name === 'Games' && <BlackjackPanel />}
      {subject.name === 'Policy' && <PolicyMap onDeck={id => { const g = groupById('n-' + id); if (g) setSel(nodeId(g.id, g.topics[0].id)); }} />}
      {(subject.name === 'Policy' || subject.name === 'Economics') && <BudgetChart />}
      {hasTree && <div className="view-toggle" role="tablist" aria-label={`How to show ${subject.name}`}>
        {(['tree', 'list'] as const).map(v => <button key={v} role="tab" aria-selected={philoView === v} className={'chip' + (philoView === v ? ' on' : '')} onClick={() => setPhiloViewSaved(v)}>{v === 'tree' ? 'Skill tree' : 'List'}</button>)}
      </div>}
      {treeView && <SkillTree subject={subject.name} ds={ds} onOpen={setSel} startStudy={startStudy} startQuiz={startQuiz} startAuto={startAuto} />}
      {!treeView && top.length > 1 && <nav className="jumpbar">
        {top.map(sec => <button key={sec} className={'pick' + (open.has(sec) ? ' on' : '')} onClick={() => jump(sec)}><Icon name={SECTION_ICON[sec] ?? 'globe'} size={14} />{sec}</button>)}
      </nav>}
      {!treeView && top.map(sec => section(sec, 0))}
      {sel && <NodeSheet ds={ds} node={sel} onSwitch={setSel} onClose={() => setSel(null)} startQuiz={q => { setSel(null); startQuiz(q); }} startStudy={n => { setSel(null); startStudy(n); }} startAuto={x => { setSel(null); startAuto(x); }} />}
    </div>
  );
}
