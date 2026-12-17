'use client';

/* Topic-page director: native vertical scroll drives a sideways camera along the blueprint street.
   Each section's model draws itself in, then its numbered callouts appear. */

import * as THREE from 'three';
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollBehavior, useReducedMotion } from '@/lib/motion';
import { clamp, ease, lerp, smoother } from '@/lib/math';
import { setH } from './Station';
import { MINIMAP } from './minimap';
import { SP, type StationRT, type TopicStore } from './store';

const { MW, MP } = MINIMAP;

export function TopicDirector({ store }: { store: TopicStore }) {
  const reduced = useReducedMotion();
  const { camera: cam } = useThree();
  const camera = cam as THREE.PerspectiveCamera;
  const N = store.n;
  const R = useMemo(() => ({
    ready: false, time: 0, target: 0, smooth: 0, lastKey: '',
    /** next frame: put the camera straight at its target (arrivals and cuts — no fly-by along the street) */
    snap: true,
    /** section that draws itself in after an arrival or cut (-1: none), and when that started */
    focus: -1, focusT: -1,
    camPos: new THREE.Vector3(5, 4.2, 12), camLook: new THREE.Vector3(0, 3, 0),
    desPos: new THREE.Vector3(), desLook: new THREE.Vector3(),
    mouse: new THREE.Vector2(), mouseS: new THREE.Vector2(),
  }), []);
  const H = () => innerHeight * 1.7;

  useEffect(() => {
    const sectionY = (i: number) => i * H() + (i === 0 ? 0 : H() * 0.72);
    const jump = (i: number) => {
      const y = sectionY(i);
      scrollTo(0, y);
      R.target = R.smooth = y;
      R.snap = true;
      const o = store.stations[i];
      R.focus = i > 0 && !o?.done ? i : -1; // draw it in, unless it's already built
      R.focusT = -1;
    };
    // neighbours: glide along the street. Two or more sections away: a quick blueprint fade-cut instead
    // of racing past everything in between (that fly-by is dizzying).
    store.api.goTo = (i: number) => {
      const cur = Math.min(N - 1, Math.max(0, Math.floor(scrollY / H())));
      const cut = store.dom.cut;
      if (Math.abs(i - cur) < 2 || !cut) return scrollTo({ top: sectionY(i), behavior: scrollBehavior() });
      cut.classList.add('on');
      setTimeout(() => { jump(i); requestAnimationFrame(() => requestAnimationFrame(() => cut.classList.remove('on'))); }, 220);
    };
    // every visit starts at section 01 — or at the section named in the URL (#seo-ready), fully drawn
    // (ignores remembered scroll positions and the back/forward cache)
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const restart = () => {
      jump(store.start);
      R.time = store.start ? 3 : 0;
    };
    restart();
    const onScroll = () => { R.target = scrollY; };
    const onLoad = () => { if (Math.abs(scrollY - sectionY(store.start)) > 1) restart(); };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) restart(); };
    const onMove = (e: PointerEvent) => R.mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('load', onLoad);
    addEventListener('pageshow', onShow);
    addEventListener('pointermove', onMove);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('load', onLoad);
      removeEventListener('pageshow', onShow);
      removeEventListener('pointermove', onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const objects = store.stations as StationRT[];
    if (!R.ready) {
      if (objects.filter(Boolean).length < N || !store.sparks) return;
      R.ready = true;
    }
    const fov = camera.aspect >= 1 ? 32 : 50; // wider lens in portrait
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const dt = Math.min(delta, 1 / 30);
    const time = (R.time += dt);
    const idle = reduced ? 0 : time; // clock for decorative idle motion; frozen with reduce motion
    store.clock.time = time;
    store.clock.dt = dt;
    R.smooth += (R.target - R.smooth) * (1 - Math.exp(-dt * 7));
    if (Math.abs(R.target - R.smooth) < 0.5) R.smooth = R.target;
    const p = R.smooth / H();
    const k = Math.min(N - 1, Math.floor(p));
    const f = k === N - 1 ? clamp(p - k) : p - k;
    const wide = innerWidth > 820;

    objects.forEach((o, i) => {
      let ct = i < k ? 1 : i > k ? 0 : i === 0 ? clamp((time - 0.5) / 2.2) : clamp((f - 0.1) / 0.42);
      // the section we arrived at (or cut to) draws itself in over ~2 s
      if (i === R.focus) {
        const b = R.focusT < 0 ? 0 : clamp((time - R.focusT - 0.3) / 1.8);
        if (b >= 1) R.focus = -1;
        else ct = Math.min(ct, b);
      }
      const prev = o.ct;
      o.ct = ct;
      o.v = Math.abs(ct - prev) / Math.max(dt, 1e-4);
      setH(o, lerp(-0.05, o.top + 0.3, ease(ct)));
      const drawing = ct > 0 && ct < 1;
      o.ring.visible = o.glow.visible = drawing;
      if (ct >= 1) { o.doneT += dt; o.done = true; } else { o.doneT = 0; o.done = false; }
      o.callouts.forEach((c, n) => {
        const a = wide ? smoother(clamp((o.doneT - 0.15 - n * 0.25) / 0.45)) : 0;
        c.mat.opacity = a * 0.9;
        (c.sprite.material as THREE.SpriteMaterial).opacity = a;
        c.sprite.visible = c.group.visible = a > 0.01;
      });
      if (drawing) {
        const hw = o.size.x / 2;
        const hd = o.size.z / 2;
        for (let m = 0, cnt = Math.min(6, Math.ceil(dt * (14 + Math.min(120, o.v * 400)))); m < cnt; m++) {
          const side = (Math.random() * 4) | 0;
          const u = Math.random() * 2 - 1;
          const x = side < 2 ? u * hw : side === 2 ? hw : -hw;
          const z = side < 2 ? (side === 0 ? hd : -hd) : u * hd;
          store.sparks!.spawn(o.x + x, o.h, z, (x / hw) * 0.6, 0.6 + Math.random(), (z / hd) * 0.6, 0.6 + Math.random() * 0.5, 0.08 + Math.random() * 0.08);
        }
        o.glow.material.opacity = 0.06 + Math.sin(idle * 20) * 0.03;
      }
    });

    const tr = k === 0 ? 0 : smoother(clamp(f / 0.4));
    const camX = k === 0 ? 0 : SP * (k - 1 + tr);
    const sway = (f - 0.5) * 2.2;
    const { desPos, desLook } = R;
    if (wide) { desPos.set(camX + 2.5 + sway, 10, 35); desLook.set(camX - 2.4 + sway * 0.4, 3.8, 0); }
    else { desPos.set(camX + 3 + sway * 0.5, 14, 35); desLook.set(camX + 0.3, -2.6, 0); }
    if (k > 0 && f < 0.4) { desPos.y += Math.sin(Math.PI * tr) * 3; desPos.z += Math.sin(Math.PI * tr) * 6; }
    R.mouseS.lerp(R.mouse, Math.min(1, dt * 3));
    desPos.x += R.mouseS.x * 1.2;
    desPos.y += R.mouseS.y * 0.8;
    if (R.snap) {
      R.camPos.copy(desPos);
      R.camLook.copy(desLook);
      R.snap = false;
      if (R.focus >= 0) R.focusT = time;
    }
    const kk = 1 - Math.exp(-dt * 6);
    R.camPos.lerp(desPos, kk);
    R.camLook.lerp(desLook, kk);
    camera.position.copy(R.camPos);
    camera.lookAt(R.camLook);
    camera.updateMatrixWorld();

    const mmX = (MP + (MW - MP * 2) * clamp(camX / Math.max(1, (N - 1) * SP))).toFixed(1);
    store.dom.mmDot?.setAttribute('cx', mmX);
    store.dom.mmPulse?.setAttribute('cx', mmX);
    store.movers.forEach((mv) => mv(idle));
    store.sparks!.update(dt, camera);

    // text panel: after the intro on section 01; otherwise once scrolled in — and, while a section draws itself
    // in after an arrival/cut, once it's mostly built
    const show = (k === 0 ? time > 0.9 : f > 0.45) && !(k === R.focus && (R.focusT < 0 || time - R.focusT < 1.4));
    if (store.dom.trackBar) store.dom.trackBar.style.width = (clamp(R.smooth / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100).toFixed(2) + '%';
    if (store.dom.cue) store.dom.cue.style.opacity = k === 0 && f < 0.15 ? '1' : '0';
    const key = `${k}|${show}|${objects.map((o) => o.done).join()}`;
    if (key !== R.lastKey) {
      R.lastKey = key;
      store.setUI({ k, show, done: objects.map((o) => o.done) });
    }
  }, -1);

  return null;
}

/** Minimap geometry shared with the HTML. */
