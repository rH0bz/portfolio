'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react';
import { SiteAudit } from '@/components/audit/SiteAudit';
import type { SatTopic } from '@/content/helpers';
import type { Card, Home, Resume } from '@/content/schema';
import { pad2 } from '@/lib/math';
import { RETURN_LABEL_KEY, takeFlag } from '@/lib/nav';
import { CONTACT_EMAIL, LINKEDIN_URL, mailto } from '@/lib/site';
import { scrollBehavior } from '@/lib/motion';
import dynamic from 'next/dynamic';
import { BUILDINGS } from './buildings';
import { BUILD_NOTES, BUILD_STACK } from './buildInfo';
import { buildSats } from './satData';
import { createCityStore, veilProgress, type CityStore, type CityUI } from './store';

// the 3D city (three.js, the largest script) is not part of the first bundle, so the text shows first.
// Its download starts as soon as this module runs (in parallel with hydration), not when it mounts.
const loadScene = () => import('./CityScene');
const RETURN_NAME = `try{var n=sessionStorage.getItem('${RETURN_LABEL_KEY}');if(n)document.getElementById('bp-to').textContent=n}catch(e){}`;
if (typeof window !== 'undefined') void loadScene();
const CityCanvas = dynamic(() => loadScene().then((m) => m.CityCanvas), { ssr: false });

const LOAD_STEPS = ['Drawing the blueprints…', 'Laying the foundations…', 'Waking up the robot…', 'Ready'];
const SECTION_H = '360vh';

// useLayoutEffect on the client, nothing on the server
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Everything the city shows that comes from /content (loaded on the server by the page). */
export interface CityContent {
  hero: Home['hero'];
  outro: Home['outro'];
  robot: Home['robot'];
  cards: Card[];
  resume: Resume;
  topics: SatTopic[];
  /** from Keystatic → Settings */
  auditEnabled: boolean;
  notice?: string;
}

export function CityExperience({ content }: { content: CityContent }) {
  const { hero: HERO, outro: OUTRO, resume: RESUME } = content;
  // cards in building order (card i ↔ building i)
  const [CARDS] = useState(() => BUILDINGS.map((p) => content.cards.find((c) => c.building === p.id)!));
  const [store] = useState(() => createCityStore({
    satDefs: buildSats(content.topics),
    names: CARDS.map((c) => c.title),
    says: content.robot.says,
    fly: content.robot.fly,
  }));
  const SATS = store.satDefs;
  const [ui, setUIState] = useState<CityUI>({
    active: -1, card: -1, done: BUILDINGS.map(() => false), pct: 0, outro: false, free: false,
    bubble: 'Hi there!', bubbleOn: false, hint: 'Drag to look around · tap the robot', hintOn: false,
  });
  const [resumeOpen, setResumeOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [buildOpen, setBuildOpen] = useState(false);
  const closeAudit = useCallback(() => setAuditOpen(false), []);
  const [loader, setLoader] = useState({ step: 0, hide: false });

  store.setUI = useCallback((patch: Partial<CityUI>) => setUIState((s) => ({ ...s, ...patch })), []);

  // came back from a topic page? skip the loader and let the director dissolve blueprint -> clay.
  // The layout's head script already showed the veil before the first paint (html.bp-return); keep it up
  // (inline) until the 3D has loaded and the director fades it out.
  useIsoLayoutEffect(() => {
    if (takeFlag('bp-return')) {
      store.returning = true;
      setLoader({ step: LOAD_STEPS.length, hide: true });
      const v = store.dom.bpveil;
      if (v) { v.style.opacity = '1'; v.classList.add('returning'); }
      document.documentElement.classList.remove('bp-return');
      try { sessionStorage.removeItem(RETURN_LABEL_KEY); } catch {}
      veilProgress(store, 0.3); // page is interactive
      loadScene().then(() => veilProgress(store, 0.55)); // 3D code downloaded
      // safety net: if the 3D never starts (no WebGL, script error), don't leave the page covered
      const t = setTimeout(() => { if (v && v.style.opacity === '1') { v.style.transition = 'opacity .6s'; v.style.opacity = '0'; } }, 8000);
      return () => clearTimeout(t);
    }
  }, [store]);

  useEffect(() => {
    if (store.returning) return;
    let st = 0;
    const iv = setInterval(() => {
      st++;
      setLoader({ step: st, hide: false });
      if (st >= LOAD_STEPS.length) {
        clearInterval(iv);
        setTimeout(() => setLoader({ step: st, hide: true }), 250);
      }
    }, 260);
    return () => clearInterval(iv);
  }, [store]);

  useEffect(() => {
    document.body.classList.toggle('free', ui.free);
  }, [ui.free]);

  return (
    <>
      <div id="app" aria-hidden="true">
        <CityCanvas store={store} />
        <div className="labels" ref={(el) => { store.dom.labelsWrap = el; }}>
          {BUILDINGS.map((p, i) => (
            <div key={p.id} className="label" style={{ position: 'absolute', left: 0, top: 0 }} ref={(el) => { store.dom.labels[i] = el; }}>
              {CARDS[i].title}
              <small>Blueprint</small>
            </div>
          ))}
          {SATS.map((s) => (
            <div key={s.idx} className="satlabel" ref={(el) => { store.dom.satLabels[s.idx] = el; }}>
              <b>{s.num}</b>{s.label}
            </div>
          ))}
        </div>
      </div>
      <div className="herofade" ref={(el) => { store.dom.herofade = el; }} />

      <main>
        <section id="intro" style={{ height: '120vh' }} ref={(el) => { store.dom.intro = el; }} />
        {BUILDINGS.map((p, i) => (
          <section key={p.id} className="proj" id={p.id} style={{ height: SECTION_H }} ref={(el) => { store.dom.sections[i] = el; }} />
        ))}
        <section id="contact" style={{ height: '170vh' }} ref={(el) => { store.dom.contact = el; }} />
      </main>

      <div className="ui hud-tl">
        <div className="brand">Robs<span>.</span></div>
        <div className="prog">
          <div className="bar"><i style={{ width: `${ui.pct}%` }} /></div>
          <p>Portfolio · {ui.pct}% built</p>
        </div>
      </div>
      <div className="ui hud-tr">
        <button className="btn icon" onClick={() => setBuildOpen(true)} aria-label="How this site is built" title="How this site is built">?</button>
        {content.auditEnabled && <button className="btn" onClick={() => setAuditOpen(true)}><span className="lg">Free </span>SEO audit</button>}
        <button className="btn primary" onClick={() => setResumeOpen(true)}>View résumé</button>
      </div>
      {content.auditEnabled && <SiteAudit open={auditOpen} onClose={closeAudit} />}

      <header className="ui hero" ref={(el) => { store.dom.hero = el; }}>
        {content.notice && <p className="notice">{content.notice}</p>}
        <div className="kick">{HERO.kick}</div>
        <h1>{HERO.titleA}{' '}<span>{HERO.titleB}</span></h1>
        <p>{HERO.text}</p>
        <div className="row">
          <a className="btn primary" href={mailto()}>Start a project</a>
          <button className="btn" onClick={() => store.api.goTo(0)}>See my work ↓</button>
        </div>
      </header>
      <div className="ui scrollcue" ref={(el) => { store.dom.cue = el; }}>
        <div className="mouse" />
        Scroll to build
      </div>

      <nav className="ui dots" aria-label="Projects" ref={(el) => { store.dom.dots = el; }}>
        {BUILDINGS.map((p, i) => (
          <button key={p.id} aria-label={CARDS[i].title} onClick={() => store.api.goTo(i)}
            className={[i === ui.active && 'active', ui.done[i] && 'done'].filter(Boolean).join(' ')}>
            <i />
            <span>{CARDS[i].title}</span>
          </button>
        ))}
      </nav>

      <FreePlay store={store} active={ui.free} />
      <div className="ui bubble" ref={(el) => { store.dom.bubble = el; }}>Hi there!</div>
      <div className={`ui draghint${ui.hintOn ? ' show' : ''}`}>
        <b>⟷</b>
        <span>{ui.hint}</span>
      </div>

      {CARDS.map((c, i) => (
        <article key={c.title} className={`ui card${ui.card === i ? ' show' : ''}`} inert={ui.card !== i}>
          <div className="kick">● {pad2(i + 1)} · Live</div>
          <h2>{c.title}</h2>
          <p>{c.text}</p>
          <div className="tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
          <nav className="secs" aria-label={`${c.title} sections`}>
            {SATS.filter((s) => s.bi === i).map((s) => (
              <a key={s.idx} href={s.href}
                onClick={(e) => { e.preventDefault(); store.hoverSat = -1; store.api.openSection(s.idx); }}
                onMouseEnter={() => { store.hoverSat = s.idx; }} onMouseLeave={() => { store.hoverSat = -1; }}
                onFocus={() => { store.hoverSat = s.idx; }} onBlur={() => { store.hoverSat = -1; }}>
                <b>{s.num}</b>{s.label}
              </a>
            ))}
          </nav>
          <a className="btn primary" href={c.href} onClick={(e) => { e.preventDefault(); store.api.openBlueprint(i, c.href); }}>
            Learn more →
          </a>
        </article>
      ))}

      <section className={`ui outro${ui.outro ? ' show' : ''}`} inert={!ui.outro}>
        <div className="kick">{OUTRO.kick}</div>
        <h2>{OUTRO.title}</h2>
        <p>{OUTRO.text}</p>
        <div className="row">
          <a className="btn primary" href={mailto()}>Start a project</a>
          <button className="btn" onClick={() => store.api.enterFree()}>🎮 Free play</button>
          <button className="btn" onClick={() => setResumeOpen(true)}>View résumé</button>
          <button className="btn" onClick={() => scrollTo({ top: 0, behavior: scrollBehavior() })}>↺ Replay</button>
        </div>
        <p className="mail">or email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
      </section>

      <div className={`ui modal${resumeOpen ? ' show' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setResumeOpen(false); }}
        role="dialog" aria-modal="true" aria-label="Résumé" inert={!resumeOpen}>
        <article className="sheet">
          <h2 className="title">{RESUME.name}</h2>
          <div className="sub">{RESUME.sub}</div>
          <h3>About</h3>
          <p>{RESUME.about}</p>
          <h3>Capabilities</h3>
          <ul className="caps">{RESUME.capabilities.map((c) => <li key={c.area}><b>{c.area}</b>{c.items}</li>)}</ul>
          <h3>Experience</h3>
          <ul className="exp">
            {RESUME.experience.map((x) => <li key={x.company}><b>{x.role}</b><span>{x.company}</span><small>{x.period}</small></li>)}
          </ul>
          <h3>Education</h3>
          <ul>{RESUME.education.map((e) => <li key={e}>{e}</li>)}</ul>
          <h3>Contact</h3>
          <p className="contact">
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </p>
          <div className="row">
            <a className="btn primary" href={mailto()}>Start a project</a>
            <button className="btn" onClick={() => setResumeOpen(false)}>Back to the city</button>
          </div>
        </article>
      </div>

      <div className={`ui modal${buildOpen ? ' show' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setBuildOpen(false); }}
        onKeyDown={(e) => { if (e.key === 'Escape') setBuildOpen(false); }}
        role="dialog" aria-modal="true" aria-label="How this site is built" inert={!buildOpen}>
        <article className="sheet build">
          <h2 className="title">How this site is built</h2>
          <div className="sub">The stack and the thinking behind this portfolio.</div>
          <h3>Stack</h3>
          <ul className="stack">{BUILD_STACK.map((t) => <li key={t.name}><b>{t.name}</b><span>{t.role}</span></li>)}</ul>
          {BUILD_NOTES.map((n) => (
            <div key={n.title}>
              <h3>{n.title}</h3>
              <ul>{n.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          ))}
          <div className="row">
            <button className="btn primary" onClick={() => setBuildOpen(false)}>Back to the city</button>
          </div>
        </article>
      </div>

      <div className="ui cut" aria-hidden="true" ref={(el) => { store.dom.cut = el; }} />
      <div className="ui bpveil" ref={(el) => { store.dom.bpveil = el; }}>
        <span className="go">Opening blueprint…</span>
        <div className="back">
          <span>Back to <b id="bp-to" suppressHydrationWarning>the city</b></span>
          <i className="vbar"><b /></i>
        </div>
        {/* runs while the HTML is parsed, before the first paint: name the topic we're returning to */}
        <script dangerouslySetInnerHTML={{ __html: RETURN_NAME }} />
      </div>
      <div className={`ui loader${loader.hide ? ' hide' : ''}`}>
        <div className="bar"><i style={{ width: `${(Math.min(loader.step, LOAD_STEPS.length) / LOAD_STEPS.length) * 100}%` }} /></div>
        <p>{LOAD_STEPS[Math.min(loader.step, LOAD_STEPS.length - 1)]}</p>
      </div>

      <noscript>
        <nav style={{ position: 'relative', zIndex: 9, padding: 24, background: '#fff' }}>
          This site uses JavaScript for its 3D city. Explore the topics:{' '}
          {CARDS.map((c, i) => (
            <span key={c.href}>{i > 0 && ' · '}<a href={c.href}>{c.title}</a></span>
          ))}
        </nav>
      </noscript>
    </>
  );
}

/** Free-play overlay: on-screen joystick + up/down buttons (keyboard is handled by the director). */
function FreePlay({ store, active }: { store: CityStore; active: boolean }) {
  const joy = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLElement>(null);
  const pid = useRef<number | null>(null);
  const [held, setHeld] = useState(0);

  const setJoy = (e: RPointerEvent) => {
    const r = joy.current!.getBoundingClientRect();
    const R = r.width / 2 - 14;
    let x = e.clientX - r.left - r.width / 2;
    let y = e.clientY - r.top - r.height / 2;
    const l = Math.hypot(x, y);
    if (l > R) { x *= R / l; y *= R / l; }
    knob.current!.style.transform = `translate(${x}px,${y}px)`;
    store.joy.set(x / R, y / R);
  };
  const endJoy = (e: RPointerEvent) => {
    if (e.pointerId !== pid.current) return;
    pid.current = null;
    knob.current!.style.transform = '';
    store.joy.set(0, 0);
  };
  const upDown = (v: number) => ({
    onPointerDown: (e: RPointerEvent<HTMLButtonElement>) => { store.upDown = v; setHeld(v); e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault(); },
    onPointerUp: () => { store.upDown = 0; setHeld(0); },
    onPointerCancel: () => { store.upDown = 0; setHeld(0); },
    onContextMenu: (e: RMouseEvent) => e.preventDefault(),
  });

  return (
    <div className="ui fp" inert={!active}>
      <div className="fp-top">🎮 Free play <span>WASD / arrows to fly · Space / Shift up &amp; down · drag to turn</span></div>
      <button className="btn primary fp-exit" onClick={() => store.api.exitFree()}>Exit free play</button>
      <div className="joy" ref={joy} aria-label="Move joystick"
        onPointerDown={(e) => { pid.current = e.pointerId; joy.current!.setPointerCapture(e.pointerId); setJoy(e); e.preventDefault(); }}
        onPointerMove={(e) => { if (e.pointerId === pid.current) setJoy(e); }}
        onPointerUp={endJoy} onPointerCancel={endJoy}>
        <i ref={knob} />
      </div>
      <div className="updown">
        <button aria-label="Fly up" className={held === 1 ? 'on' : ''} {...upDown(1)}>▲</button>
        <button aria-label="Fly down" className={held === -1 ? 'on' : ''} {...upDown(-1)}>▼</button>
      </div>
    </div>
  );
}
