'use client';

import * as THREE from 'three';
import { memo, useCallback, useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { Canvas } from '@react-three/fiber';
import { CANVAS_DPR, Prewarm } from '@/three/kit';
import { calloutsFor, sectionFromHash, workCallouts, type TopicLink } from '@/content/helpers';
import type { Topic, WorkItem } from '@/content/schema';
import { pad2 } from '@/lib/math';
import { mailto } from '@/lib/site';
import { setFlag, takeFlag } from '@/lib/nav';
import { MINIMAP, TopicDirector } from './Director';
import { NOTES } from './models';
import { Panel } from './Panels';
import { SparksMesh } from './Sparks';
import { Station } from './Station';
import { PAPER, createTopicStore, type TopicStore, type TopicUI } from './store';
import { Street } from './Street';
import { setTextFamily } from './text';
import { ProjectModal, WorkTray } from './Work';

const LOAD_STEPS = ['Drawing the blueprints…', 'Measuring twice…', 'Ready'];
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const hex = (c: string) => new THREE.Color(c).getHex();

const TopicCanvas = memo(function TopicCanvas({ topic, work, store }: { topic: Topic; work: WorkItem[]; store: TopicStore }) {
  const accent = hex(topic.accent);
  const hi = hex(topic.hi);
  return (
    <Canvas
      flat
      frameloop="never"
      dpr={CANVAS_DPR}
      camera={{ fov: 32, near: 0.1, far: 500, position: [5, 4.2, 12] }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 50, 135]} />
      {topic.sections.map((s, i) => (
        <Station key={i} i={i} obj={s.obj} notes={(s.kind === 'work' ? workCallouts(work) : calloutsFor(s) ?? NOTES[s.obj]).slice(0, 3)} accent={accent} hi={hi} store={store} />
      ))}
      <Street n={topic.sections.length} hi={hi} store={store} />
      <SparksMesh store={store} />
      <TopicDirector store={store} />
      <Prewarm />
    </Canvas>
  );
});

export function TopicExperience({ topic, others, work }: { topic: Topic; others: TopicLink[]; work: WorkItem[] }) {
  const N = topic.sections.length;
  const [store] = useState(() => createTopicStore(N));
  const [ui, setUIState] = useState<TopicUI>({ k: 0, show: false, done: topic.sections.map(() => false) });
  const [loader, setLoader] = useState({ step: 0, hide: false, quick: false, text: '' });
  const [fontReady, setFontReady] = useState(false);
  const [openWork, setOpenWork] = useState<number | null>(null);
  const closeWork = useCallback(() => setOpenWork(null), []);
  store.setUI = useCallback((patch: Partial<TopicUI>) => setUIState((s) => ({ ...s, ...patch })), []);

  // arrived via a blueprint transition? skip the slow loader
  useIsoLayoutEffect(() => {
    store.start = sectionFromHash(topic, location.hash);
    if (takeFlag('bp-arrive')) {
      setLoader({ step: LOAD_STEPS.length, hide: false, quick: false, text: 'Blueprint ready' });
      const t = setTimeout(() => setLoader((l) => ({ ...l, hide: true })), 120);
      return () => clearTimeout(t);
    }
    let st = 0;
    const iv = setInterval(() => {
      st++;
      setLoader({ step: st, hide: false, quick: false, text: '' });
      if (st >= LOAD_STEPS.length) {
        clearInterval(iv);
        setTimeout(() => setLoader((l) => ({ ...l, hide: true })), 200);
      }
    }, 220);
    return () => clearInterval(iv);
  }, []);

  // canvas text (callouts, rulers) needs the web font loaded first
  useEffect(() => {
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim();
    const done = () => { setTextFamily(family ? `${family}, system-ui, sans-serif` : ''); setFontReady(true); };
    const t = setTimeout(done, 1500);
    (family ? Promise.all([document.fonts.load(`600 64px ${family}`), document.fonts.load(`700 64px ${family}`)]) : Promise.resolve())
      .then(() => { clearTimeout(t); done(); }, done);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setLoader((l) => ({ ...l, hide: true })); };
    addEventListener('pageshow', onShow);
    return () => removeEventListener('pageshow', onShow);
  }, []);

  /** blueprint → blueprint / back-to-city transitions */
  const nav = useCallback((href: string) => (e: MouseEvent) => {
    e.preventDefault();
    const toCity = href === '/' || href.startsWith('/#');
    setFlag(toCity ? 'bp-return' : 'bp-arrive');
    setLoader({ step: LOAD_STEPS.length, hide: false, quick: true, text: toCity ? 'Back to the city…' : 'Opening blueprint…' });
    setTimeout(() => (location.href = href), 460);
  }, []);
  const goTo = useCallback((i: number) => store.api.goTo(i), [store]);

  const vars = { '--accent': topic.accent, '--hi': topic.hi, '--soft': topic.soft } as CSSProperties;
  const k = ui.k;
  const pct = (Math.min(loader.step, LOAD_STEPS.length) / LOAD_STEPS.length) * 100;

  return (
    <div style={vars} className={topic.sections[k].kind === 'work' && ui.show ? 'on-work' : undefined}>
      <div id="app" aria-hidden="true">{fontReady && <TopicCanvas topic={topic} work={work} store={store} />}</div>
      <div className="fade" />
      <main>
        {topic.sections.map((_, i) => <div key={i} style={{ height: '170vh' }} />)}
        <div style={{ height: '100vh' }} />
      </main>

      <header className="ui top">
        <div className="left">
          <a className="btn" href={`/#${topic.back}`} onClick={nav(`/#${topic.back}`)}>← Back</a>
          <a className="brand" href="/" onClick={nav('/')}>Robs<span>.</span></a>
          <span className="chip"><i />{topic.name}</span>
        </div>
        <a className="btn primary" href={mailto(topic.subject)}>Start a project</a>
      </header>

      {topic.sections.map((s, i) => (
        <Panel key={i} t={topic} s={s} others={others} show={i === k && ui.show} goTo={goTo} nav={nav} />
      ))}
      {work.length > 0 && (
        <WorkTray t={topic} items={work} show={topic.sections[k].kind === 'work' && ui.show} onOpen={setOpenWork} />
      )}
      <ProjectModal t={topic} items={work} index={openWork} onClose={closeWork} onGo={setOpenWork} />

      <nav className="ui steps" aria-label="Sections">
        {topic.sections.map((s, i) => (
          <button key={i} aria-label={s.label} onClick={() => goTo(i)} className={[i === k && 'on', ui.done[i] && 'done'].filter(Boolean).join(' ')}>
            <i />
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
      <div className="ui minimap" role="navigation" aria-label="Site plan">
        <div className="mm-h"><b>Site plan</b><span>Scale 1 : 500</span></div>
        <svg viewBox={`0 0 ${MINIMAP.MW} 62`}>
          <line className="rail" x1={MINIMAP.MP - 12} y1={36} x2={MINIMAP.MW - MINIMAP.MP + 12} y2={36} />
          <line className="road" x1={MINIMAP.MP - 12} y1={42} x2={MINIMAP.MW - MINIMAP.MP + 12} y2={42} />
          {topic.sections.map((s, i) => {
            const x = MINIMAP.x(i, N);
            return (
              <g key={i} className={['pad', i === k && 'on', ui.done[i] && 'done'].filter(Boolean).join(' ')} onClick={() => goTo(i)}>
                <title>{s.label}</title>
                <rect x={x - 9} y={8} width={18} height={16} rx={1} />
                <line x1={x} y1={24} x2={x} y2={36} />
                <text x={x} y={56}>{pad2(i + 1)}</text>
              </g>
            );
          })}
          <circle id="mmPulse" ref={(el) => { store.dom.mmPulse = el; }} cx={MINIMAP.x(0, N)} cy={39} r={4} />
          <circle id="mmDot" ref={(el) => { store.dom.mmDot = el; }} cx={MINIMAP.x(0, N)} cy={39} r={4} />
        </svg>
      </div>
      <div className="ui titleblock" aria-hidden="true">
        <div className="wide"><small>Drawing</small><b>{topic.name}</b></div>
        <div><small>Sheet</small><b>{pad2(k + 1)} / {pad2(N)}</b></div>
        <div><small>Section</small><b>{topic.sections[k].label}</b></div>
        <div><small>Scale</small><b>1 : 100</b></div>
        <div><small>Drawn by</small><b>Robs</b></div>
      </div>
      <div className="ui track"><i ref={(el) => { store.dom.trackBar = el; }} /></div>
      <div className="ui cue" ref={(el) => { store.dom.cue = el; }}>Scroll to explore <b>↓</b></div>
      <div className={['ui loader', loader.quick && 'quick', loader.hide && 'hide'].filter(Boolean).join(' ')}>
        <div className="brand">Robs<span>.</span></div>
        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        <p>{loader.text || LOAD_STEPS[Math.min(loader.step, LOAD_STEPS.length - 1)]}</p>
      </div>
    </div>
  );
}
