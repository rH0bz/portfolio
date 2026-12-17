'use client';

/* "How this site is built": tabs (stack / under the hood / pipeline) plus live stats read from the
   running renderer. Page UI: never import three here (type imports only). */

import { useEffect, useState } from 'react';
import { BUILD_FACTS, BUILD_FLOWS, BUILD_NOTES, BUILD_STACK, BUILD_TECH } from './buildInfo';
import type { CityStore } from './store';

const TABS = ['Stack', 'Under the hood', 'Pipeline'] as const;
type Tab = (typeof TABS)[number];

interface Live { fps: number; calls: number; tris: number; meshes: number; dpr: number }

const fmt = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n.toLocaleString('en-US'));

/** Samples the city's renderer twice a second while the panel is open. */
function useLive(store: CityStore, on: boolean) {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    if (!on) return;
    let frames = 0;
    let raf = 0;
    let t0 = performance.now();
    let meshes = -1;
    const tick = () => { frames++; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const id = setInterval(() => {
      const gl = store.gl;
      if (!gl) return setLive(null);
      if (meshes < 0 && store.scene) {
        meshes = 0;
        store.scene.traverse((o) => { if ((o as { isMesh?: boolean }).isMesh) meshes++; });
      }
      const now = performance.now();
      const fps = Math.round((frames * 1000) / (now - t0));
      frames = 0;
      t0 = now;
      setLive({ fps, calls: gl.info.render.calls, tris: gl.info.render.triangles, meshes: Math.max(meshes, 0), dpr: gl.getPixelRatio() });
    }, 500);
    return () => { cancelAnimationFrame(raf); clearInterval(id); };
  }, [store, on]);
  return on ? live : null;
}

export function BuildPanel({ open, onClose, store }: { open: boolean; onClose: () => void; store: CityStore }) {
  const [tab, setTab] = useState<Tab>('Stack');
  const live = useLive(store, open);

  return (
    <div className={`ui modal${open ? ' show' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
      role="dialog" aria-modal="true" aria-label="How this site is built" inert={!open}>
      <article className="sheet build">
        <h2 className="title">How this site is built</h2>
        <div className="sub">A 3D portfolio, modelled, animated and shipped in code.</div>

        <div className="live" aria-live="off">
          <span className="dot" />
          <b>Live from your browser</b>
          {live ? (
            <span className="nums">
              <span><i>{live.fps}</i> fps</span>
              <span><i>{fmt(live.calls)}</i> draw calls</span>
              <span><i>{fmt(live.tris)}</i> triangles</span>
              <span><i>{fmt(live.meshes)}</i> meshes</span>
              <span><i>{live.dpr}×</i> pixel ratio</span>
            </span>
          ) : (
            <span className="nums">3D is still loading…</span>
          )}
        </div>

        <ul className="facts">
          {BUILD_FACTS.map((f) => <li key={f.label}><b>{f.value}</b><span>{f.label}</span></li>)}
        </ul>

        <div className="tabs" role="tablist" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t} role="tab" id={`bt-${t}`} aria-selected={tab === t} aria-controls="build-tab" className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div id="build-tab" role="tabpanel" aria-labelledby={`bt-${tab}`} key={tab} className="tabbody">
          {tab === 'Stack' && (
            <>
              <ul className="stack">{BUILD_STACK.map((t) => <li key={t.name}><b>{t.name}</b><span>{t.role}</span></li>)}</ul>
              <h3>Also</h3>
              <ul>{BUILD_NOTES.map((n) => <li key={n}>{n}</li>)}</ul>
            </>
          )}
          {tab === 'Under the hood' && (
            <ul className="tech">
              {BUILD_TECH.map((t) => <li key={t.title}><small>{t.tag}</small><b>{t.title}</b><p>{t.body}</p></li>)}
            </ul>
          )}
          {tab === 'Pipeline' && BUILD_FLOWS.map((f) => (
            <div key={f.title}>
              <h3>{f.title}</h3>
              <ol className="flow">
                {f.steps.map((s, i) => <li key={s.name}><i>{i + 1}</i><b>{s.name}</b><span>{s.note}</span></li>)}
              </ol>
            </div>
          ))}
        </div>

        <div className="row">
          <button className="btn primary" onClick={onClose}>Back to the city</button>
        </div>
      </article>
    </div>
  );
}
