import { useEffect, useState } from 'react';
import { loadDataset } from './data';
import { reconcile, removeDeviceDecks, update, useProgress } from './srs';
import { PUBLISHED_DEVICE } from './notes';
import { setChosenSounds, sounds, startMusic, stopMusic, unlockAudio } from './sound';
import { Quiz } from './views/Quiz';
import { Landing } from './views/Landing';
import type { QuizSpec } from './components/Study';
import type { Dataset } from './types';
import type { CardRef } from './cards';
import { Ribbon, type Tab } from './components/Ribbon';
import { Study } from './components/Study';
import { Tree, NodeSheet } from './views/Tree';
import { MapView } from './views/MapView';
import { Atlas } from './views/Atlas';
import { Dashboard } from './views/Dashboard';
import { Me } from './views/Me';
import { Browse } from './views/Browse';

export function App() {
  const [ds, setDs] = useState<Dataset | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(() => ((location.hash.slice(1) === 'home' ? 'tree' : location.hash.slice(1)) as Tab) || 'tree');
  // The title screen shows every time the app opens, except when the app restarted itself (after saving a device deck).
  const [landing, setLanding] = useState(() => { try { if (sessionStorage.getItem('geoquest:skipTitle')) { sessionStorage.removeItem('geoquest:skipTitle'); return false; } } catch { /* ignore */ } return true; });
  const [leaving, setLeaving] = useState(false); // the title screen fading out after Start
  const [menu, setMenu] = useState(false);
  const [treeKey, setTreeKey] = useState(0); // bumped when you tap Library: back to the Library's front page
  const [sheet, setSheet] = useState<string | null>(null);
  const [session, setSession] = useState<null | { quiz?: QuizSpec; nodes?: string[]; cards?: CardRef[]; auto?: boolean }>(null);
  const p = useProgress();

  useEffect(() => { loadDataset().then(d => { reconcile(d); removeDeviceDecks(PUBLISHED_DEVICE); setDs(d); }).catch(e => setErr(String(e))); }, []);
  useEffect(() => { history.replaceState(null, '', '#' + tab); }, [tab]);
  // Phones only allow sound that starts from a tap: unlock audio on the first one.
  useEffect(() => {
    const h = () => unlockAudio();
    window.addEventListener('pointerdown', h, { once: true });
    window.addEventListener('keydown', h, { once: true });
    return () => { window.removeEventListener('pointerdown', h); window.removeEventListener('keydown', h); };
  }, []);
  useEffect(() => { setChosenSounds(p.settings.sfx); }, [p.settings.sfx]);
  // Music plays once you're past the title screen, if it's switched on.
  useEffect(() => { if (p.settings.music && !landing) startMusic(); else stopMusic(); }, [p.settings.music, landing]);
  // A soft click for buttons and tabs (the study screen and toggles choose their own sounds: data-sfx).
  const soundOn = p.settings.sound;
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (!soundOn) return;
      const b = (e.target as HTMLElement).closest('button, a.btn, [role="tab"]') as HTMLElement | null;
      if (!b || b.closest('.study') || (b as HTMLButtonElement).disabled) return;
      const kind = b.dataset.sfx;
      if (kind === 'none') return;
      (kind === 'toggle' ? sounds.toggle : kind === 'open' ? sounds.open : kind === 'back' ? sounds.back : sounds.tap)();
    };
    document.addEventListener('click', h, true);
    return () => document.removeEventListener('click', h, true);
  }, [soundOn]);
  useEffect(() => {
    const t = p.settings.theme;
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  }, [p.settings.theme]);

  if (err) return <div className="splash">Couldn't load the data: {err}</div>;
  if (!ds) return <div className="splash">Loading the world…</div>;
  // Start: the chime plays, the globe swells and the title fades, then the app rises into place.
  const leave = (then: () => void) => {
    if (leaving) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLeaving(true);
    setTimeout(() => { setLanding(false); setLeaving(false); then(); }, reduce ? 0 : 650);
  };
  if (landing) return <Landing ds={ds} leaving={leaving}
    onStart={() => { if (p.settings.sound) sounds.startup(); leave(() => { setMenu(false); if (!p.active.length) setTab('tree'); }); }}
    onSettings={() => leave(() => setMenu(true))} />;
  if (session) return <><Study key={(session.auto ? 'auto:' : '') + (session.quiz?.key ?? 'srs') + (session.nodes?.join(',') ?? '')} auto={session.auto} ds={ds} quiz={session.quiz} nodes={session.nodes} cards={session.cards} onExit={() => { setSession(null); setSheet(null); }} goOpen={setSheet} goQuiz={() => { setSession(null); setTab('quiz'); }} />{sheet && <NodeSheet ds={ds} node={sheet} onSwitch={setSheet} onClose={() => setSheet(null)} startQuiz={q => { setSheet(null); setSession({ quiz: q }); }} startStudy={n => { setSheet(null); setSession({ nodes: n }); }} startAuto={x => { setSheet(null); setSession({ ...x, auto: true }); }} />}</>;
  const startQuiz = (quiz: QuizSpec) => setSession({ quiz });
  const startStudy = (nodes?: string[]) => setSession({ nodes });
  const startCards = (cards: CardRef[]) => setSession({ cards });
  const startAuto = (spec: { nodes?: string[]; cards?: CardRef[]; quiz?: QuizSpec }) => setSession({ ...spec, auto: true });
  // Map and Atlas are one tab: the same places, drawn or listed.
  const switcher = <div className="seg view-switch">{([['map', 'Map'], ['atlas', 'List']] as const).map(([t, l]) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{l}</button>)}</div>;

  return (
    <div className="app app-enter">
      <Ribbon tab={tab} setTab={t => { if (t === 'tree') { try { localStorage.removeItem('geoquest:subject'); } catch { /* ignore */ } setTreeKey(k => k + 1); window.scrollTo({ top: 0 }); } setTab(t); }} menu={menu} setMenu={setMenu} goHome={() => setLanding(true)} />
      <main className={'tab-' + tab}>
        {tab === 'tree' && <Tree key={treeKey} ds={ds} startQuiz={startQuiz} startStudy={startStudy} startAuto={startAuto} startCards={startCards} goDashboard={() => setTab('dash')} goBrowse={() => setTab('browse')} />}
        {tab === 'quiz' && <Quiz ds={ds} start={startQuiz} startAuto={startAuto} />}
        {tab === 'map' && <MapView ds={ds} switcher={switcher} />}
        {tab === 'atlas' && <div className="atlas-page">{switcher}<Atlas ds={ds} /></div>}
        {tab === 'dash' && <Dashboard />}
        {tab === 'browse' && <Browse ds={ds} back={() => setTab('tree')} startCards={startCards} />}
        {tab === 'me' && <Me ds={ds} startStudy={startStudy} />}
      </main>
    </div>
  );
}
