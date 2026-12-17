'use client';

/* The city's "director": one useFrame (runs before everything else) that turns scroll position
   into the story — which building compiles, where the robot flies, where the camera looks — plus
   free-play flying and the city <-> blueprint page transition. Scene objects register themselves
   in the store; the director only animates them. */

import * as THREE from 'three';
import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { clamp, ease, lerp, smoother } from '@/lib/math';
import { prefersReducedMotion, scrollBehavior, useReducedMotion } from '@/lib/motion';
import { setFlag } from '@/lib/nav';
import { COL, PROJECTS } from './models';
import { setH } from './Building';
import { setSatH } from './Satellites';
import { veilProgress, type BuildingRT, type CityStore, type SatRT } from './store';

const N = PROJECTS.length;
const T1 = 0.32;
const T2 = 0.78;
const START = new THREE.Vector3(6, 14, 18);
const END = new THREE.Vector3(0, 22, 0);
const UP = new THREE.Vector3(0, 1, 0);
const C = { blue: new THREE.Color(COL.blue), yellow: new THREE.Color(COL.yellow), white: new THREE.Color(0xffffff), pale: new THREE.Color(0xbcd0ff) };
const PAPER = new THREE.Color(0x1d4e9e);
const BG0 = new THREE.Color(COL.bg);
const INKW = new THREE.Color(0xffffff);
const PAD_LIVE = new THREE.Color(0xe3ebf4);
const PAD_BP = new THREE.Color(0xd3e2fb);

interface Pose { p: THREE.Vector3; l: THREE.Vector3 }
const pose = (): Pose => ({ p: new THREE.Vector3(), l: new THREE.Vector3() });
/** what the camera zooms into when leaving for a topic page (a building or a satellite) */
interface Focus { center: THREE.Vector3; radius: number; top: number }
interface Trans { dir: 1 | -1; t: number; dur: number; s: number; href?: string; b?: Focus; from?: THREE.Vector3; lookFrom?: THREE.Vector3; gone?: boolean }
/** satellites start building right after their building is Live, one after another */
const satStart = (j: number) => T2 + 0.005 + j * 0.02;
const SAT_DUR = 0.045;
const LIVE_AT = 0.9; // where "go to project" lands: building + satellites finished
interface BpMat { m: THREE.Material & { color?: THREE.Color }; op: number; tr: boolean }

export function CityDirector({ store }: { store: CityStore }) {
  const reduced = useReducedMotion();
  const { camera: cam, scene, gl } = useThree();
  const camera = cam as THREE.PerspectiveCamera;

  // all mutable runtime state lives here (never triggers React renders)
  const R = useMemo(() => ({
    ready: false, time: 0, target: 0, smooth: 0,
    /** next frame: put the camera straight at its target (after a cut, so it doesn't sweep across the city) */
    snapCam: false,
    L: null as null | { intro: number; secs: [number, number][]; outro: number; max: number },
    trans: null as Trans | null,
    bp: null as null | { solids: BpMat[]; lines: { m: THREE.LineBasicMaterial; col: THREE.Color; op: number }[] },
    free: false, savedY: 0, enterT: 0, returnT: 0, freeTheta: 0, freePhi: 0.95, nearI: -1,
    fpPos: new THREE.Vector3(), fpVel: new THREE.Vector3(), fpReturnFrom: new THREE.Vector3(),
    keys: {} as Record<string, boolean>,
    robotYaw: 0, joyT: 0, sayI: 0, bubbleT: 0,
    camPos: new THREE.Vector3(70, 60, 70), camLook: new THREE.Vector3(0, 3, 0),
    desPos: new THREE.Vector3(), desLook: new THREE.Vector3(),
    INTRO: pose(), P1: pose(), P2: pose(),
    sph: new THREE.Spherical(), off: new THREE.Vector3(), r: new THREE.Vector3(),
    dp: new THREE.Vector3(), prevDp: START.clone(), tmp: new THREE.Vector3(), tmp2: new THREE.Vector3(),
    mouse: new THREE.Vector2(), mouseS: new THREE.Vector2(),
    look: { yaw: 0, pitch: 0, yawT: 0, pitchT: 0, last: -10 },
    drag: null as null | { id: number; x: number; y: number; lx: number; ly: number; on: boolean; moved: number; touch: boolean },
    hintDone: false, hintShownAt: -1, hoverSat: -1,
    shocks: [] as { m: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>; t: number }[],
    lastUI: '', lastW: 0, lastH: 0,
    ray: new THREE.Raycaster(),
  }), []);

  const B = () => store.buildings as BuildingRT[];
  const S = () => store.sats as SatRT[];

  /* ---------- layout ---------- */
  const measure = () => {
    const d = store.dom;
    if (!d.intro || !d.contact) return;
    R.L = {
      intro: d.intro.offsetHeight,
      secs: d.sections.map((s) => [s!.offsetTop, s!.offsetHeight] as [number, number]),
      outro: d.contact.offsetTop,
      max: Math.max(1, document.documentElement.scrollHeight - innerHeight),
    };
  };
  const resize = () => {
    const wide = innerWidth / innerHeight >= 1;
    camera.fov = wide ? 32 : 50;
    camera.updateProjectionMatrix();
    if (innerWidth > 820) { R.INTRO.p.set(42, 34, 42); R.INTRO.l.set(-10, 3, 10); }
    else { R.INTRO.p.set(46, 40, 46); R.INTRO.l.set(0, 9, 0); }
    measure();
  };
  /* Go to building i. The next or previous building: glide as before. Two or more away: a quick fade-cut to
     just before that building's build starts, then a short glide so it builds in front of you — instead of
     flying through (and building) every building in between, which is dizzying. */
  const goTo = (i: number) => {
    const L = R.L;
    if (!L) return;
    const [top, h] = L.secs[i];
    const live = top + h * LIVE_AT;
    const s = R.smooth;
    const cur = s < L.secs[0][0] ? -1 : L.secs.findIndex(([t, hh]) => s >= t && s < t + hh);
    const from = cur < 0 && s >= L.secs[0][0] ? N : cur; // past the last building = outro
    const cut = store.dom.cut;
    if (!cut || prefersReducedMotion() || Math.abs(i - from) < 2 || R.free || R.trans) return scrollTo({ top: live, behavior: scrollBehavior() });
    cut.classList.add('on');
    setTimeout(() => {
      const y = top + h * (T1 - 0.02); // camera at the building, build about to start
      scrollTo(0, y);
      R.target = R.smooth = y;
      R.snapCam = true;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cut.classList.remove('on');
        setTimeout(() => scrollTo({ top: live, behavior: 'smooth' }), 250);
      }));
    }, 260);
  };

  /* ---------- blueprint transition ---------- */
  const bpPrepare = () => {
    if (R.bp) return R.bp;
    const solids: BpMat[] = [];
    const lines = new Set<THREE.LineBasicMaterial>();
    scene.traverse((o) => {
      if (o.userData.noBp) return;
      const any = o as THREE.Mesh & THREE.Line;
      if ((o as THREE.Line).isLine) {
        const m = any.material as THREE.LineBasicMaterial;
        if (m && m.color) lines.add(m);
        return;
      }
      if ((o as THREE.Mesh).isMesh && any.material) {
        const m = any.material as THREE.Material & { color?: THREE.Color };
        if (m.userData.bp) return;
        m.userData.bp = 1;
        solids.push({ m, op: m.opacity, tr: m.transparent });
        m.transparent = true;
        m.needsUpdate = true;
      }
    });
    R.bp = { solids, lines: [...lines].map((m) => ({ m, col: m.color.clone(), op: m.opacity })) };
    return R.bp;
  };
  const bg = () => scene.background as THREE.Color;
  const bpApply = (a: number) => {
    const P = bpPrepare();
    const sa = smoother(clamp(a * 1.5));
    const fade = smoother(clamp((a - 0.15) / 0.55));
    bg().lerpColors(BG0, PAPER, sa);
    scene.fog!.color.copy(bg());
    store.ground?.material.color.copy(bg());
    P.solids.forEach((s) => (s.m.opacity = s.op * (1 - fade)));
    P.lines.forEach((L) => { L.m.color.lerpColors(L.col, INKW, sa); L.m.opacity = lerp(L.op, 1, sa); });
    B().forEach((b) => (b.wire.constant = a > 0.01 ? 1e4 : -b.h));
    S().forEach((s) => (s.wire.constant = a > 0.01 ? 1e4 : -s.h));
    if (store.grid) (store.grid.material as THREE.Material).opacity = lerp(0.14, 0, sa);
    if (store.gridW) (store.gridW.material as THREE.Material).opacity = 0.16 * sa;
  };
  const bpRestore = () => {
    const P = bpPrepare();
    P.solids.forEach((s) => { s.m.opacity = s.op; s.m.transparent = s.tr; s.m.needsUpdate = true; delete s.m.userData.bp; });
    P.lines.forEach((L) => { L.m.color.copy(L.col); L.m.opacity = L.op; });
    bg().copy(BG0);
    scene.fog!.color.copy(BG0);
    store.ground?.material.color.copy(BG0);
    if (store.gridW) (store.gridW.material as THREE.Material).opacity = 0;
    B().forEach((b) => (b.wire.constant = -b.h));
    S().forEach((s) => (s.wire.constant = -s.h));
    R.bp = null;
  };
  const veil = (o: number) => { if (store.dom.bpveil) store.dom.bpveil.style.opacity = String(o); };

  const leaveFor = (focus: Focus, href: string, name: string) => {
    if (R.trans || !R.ready) return;
    if (R.free) exitFree();
    R.trans = { dir: 1, t: 0, dur: 1.7, s: R.smooth, href, b: focus, from: R.camPos.clone(), lookFrom: R.camLook.clone() };
    document.body.classList.add('leaving');
    store.dom.bpveil?.classList.remove('returning');
    const t = store.dom.bpveil?.querySelector('span');
    if (t) t.textContent = `Opening blueprint · ${name}`;
    document.documentElement.style.overflow = 'hidden';
  };
  const openBlueprint = (i: number, href: string) => {
    const b = B()[i];
    if (b) leaveFor(b, href, store.names[i]);
  };
  const openSection = (idx: number) => {
    const s = S()[idx];
    if (s) leaveFor({ center: s.center, radius: 2.2, top: s.top + 1.5 }, s.href, `${store.names[s.bi]} · ${s.label}`);
  };

  /* ---------- free play ---------- */
  const enterFree = () => {
    if (R.free || !R.ready || !store.robot) return;
    R.free = true; R.returnT = 0; R.savedY = scrollY;
    document.body.classList.add('free');
    gl.domElement.style.touchAction = 'none';
    R.fpPos.copy(store.robot.group.position); R.fpVel.set(0, 0, 0); R.look.yawT = R.look.pitchT = 0;
    R.sph.setFromVector3(R.off.subVectors(camera.position, R.fpPos)); R.freeTheta = R.sph.theta; R.freePhi = 0.95; R.enterT = 1.6;
    R.lastUI = '';
    say(store.fly, 2);
    store.setUI({ free: true });
  };
  const exitFree = () => {
    if (!R.free) return;
    R.free = false; R.returnT = 1; R.fpReturnFrom.copy(R.fpPos);
    document.body.classList.remove('free');
    scrollTo(0, R.savedY); R.target = R.smooth = R.savedY;
    gl.domElement.style.touchAction = '';
    Object.keys(R.keys).forEach((k) => (R.keys[k] = false));
    store.joy.set(0, 0); store.upDown = 0; R.nearI = -1; R.lastUI = '';
    store.setUI({ free: false });
  };

  const say = (txt: string, secs: number) => {
    R.bubbleT = secs;
    if (store.dom.bubble) store.dom.bubble.textContent = txt;
  };
  const cheer = () => {
    const robot = store.robot!.group;
    if (R.joyT > 0.4) return;
    R.joyT = 1.3;
    say(store.says[R.sayI++ % store.says.length], 2.2);
    const cols = [C.blue, C.yellow, C.white, new THREE.Color(0xff7a45), new THREE.Color(0x2fbf71)];
    for (let i = 0; i < 40; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 3);
      v.y = Math.abs(v.y) + 2;
      store.bits!.spawn(robot.position.x, robot.position.y, robot.position.z, v.x, v.y, v.z, 0.9 + Math.random() * 0.6, cols[i % 5], 6, 0.1 + Math.random() * 0.08);
    }
  };
  const burst = (b: BuildingRT) => {
    const acc = new THREE.Color(b.p.accent);
    const cols = [acc, C.yellow, C.blue, C.white];
    for (let i = 0; i < 80; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(3 + Math.random() * 6);
      v.y = Math.abs(v.y) * 1.4 + 3;
      store.bits!.spawn(b.center.x, b.top * 0.6, b.center.z, v.x, v.y, v.z, 0.9 + Math.random() * 0.8, cols[i % 4], 9, 0.14 + Math.random() * 0.14);
    }
    const s = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96), new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(b.center.x, 0.05, b.center.z);
    scene.add(s);
    R.shocks.push({ m: s, t: 0 });
  };

  /** small celebration when a satellite finishes */
  const satPop = (s: SatRT) => {
    const acc = new THREE.Color(store.satDefs[s.idx].accent);
    const cols = [acc, C.yellow, C.white];
    for (let i = 0; i < 22; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1.5 + Math.random() * 2.5);
      v.y = Math.abs(v.y) * 1.2 + 2;
      store.bits!.spawn(s.center.x, s.top * 0.6, s.center.z, v.x, v.y, v.z, 0.7 + Math.random() * 0.5, cols[i % 3], 9, 0.08 + Math.random() * 0.07);
    }
  };

  /** lay each road from the edge of its building's pad to the satellite's pad */
  const layoutRoads = () => {
    S().forEach((s) => {
      const b = B()[s.bi];
      const dx = s.center.x - b.center.x;
      const dz = s.center.z - b.center.z;
      const len = Math.hypot(dx, dz);
      const ux = dx / len;
      const uz = dz / len;
      const hw = b.size.x / 2 + 1.5;
      const hd = b.size.z / 2 + 1.5;
      const t0 = Math.min(Math.abs(ux) > 1e-3 ? hw / Math.abs(ux) : 1e9, Math.abs(uz) > 1e-3 ? hd / Math.abs(uz) : 1e9);
      const t1 = len - 1.95;
      const start = new THREE.Vector3(b.center.x + ux * t0, 0.012, b.center.z + uz * t0);
      s.roadLen = Math.max(0.01, t1 - t0);
      s.road.position.copy(start);
      s.road.rotation.y = Math.atan2(-uz, ux);
      s.dash.geometry.setFromPoints([start.clone().setY(0.03), new THREE.Vector3(b.center.x + ux * t1, 0.03, b.center.z + uz * t1)]);
      s.dash.computeLineDistances();
    });
  };

  /* ---------- picking ---------- */
  const ndc = (x: number, y: number) => new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  const hitRobot = (x: number, y: number) => {
    if (!store.robot) return false;
    R.ray.setFromCamera(ndc(x, y), camera);
    return R.ray.intersectObject(store.robot.group, true).length > 0;
  };
  const hitBuilding = (x: number, y: number) => {
    R.ray.setFromCamera(ndc(x, y), camera);
    let best = -1;
    let bd = Infinity;
    const p = new THREE.Vector3();
    B().forEach((b, i) => {
      if (b && R.ray.ray.intersectBox(b.box, p)) {
        const d = p.distanceTo(camera.position);
        if (d < bd) { bd = d; best = i; }
      }
    });
    return best;
  };
  const hitSat = (x: number, y: number) => {
    R.ray.setFromCamera(ndc(x, y), camera);
    let best = -1;
    let bd = Infinity;
    const p = new THREE.Vector3();
    S().forEach((s) => {
      if (s && R.ray.ray.intersectBox(s.hitBox, p)) {
        const d = p.distanceTo(camera.position);
        if (d < bd) { bd = d; best = s.idx; }
      }
    });
    return best;
  };

  /* ---------- DOM events ---------- */
  useEffect(() => {
    store.api = {
      goTo,
      scrollToEnd: () => R.L && scrollTo({ top: R.L.max, behavior: scrollBehavior() }),
      openBlueprint,
      openSection,
      enterFree,
      exitFree,
    };
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    R.target = R.smooth = scrollY;
    R.lastW = innerWidth; R.lastH = innerHeight;
    const canvas = gl.domElement;
    const blocked = (e: Event) => !!(e.target as Element | null)?.closest?.('button,a,.card,.modal,.outro,.hero .row,.dots,.joy,.updown');

    const onScroll = () => {
      R.target = scrollY;
      if (R.free && Math.abs(scrollY - R.savedY) > 1) scrollTo(0, R.savedY);
    };
    const onResize = () => {
      if (innerWidth === R.lastW && Math.abs(innerHeight - R.lastH) < 160) { R.lastH = innerHeight; return; }
      R.lastW = innerWidth; R.lastH = innerHeight;
      resize();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!R.free) return;
      R.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) e.preventDefault();
      if (e.code === 'Escape') exitFree();
    };
    const onKeyUp = (e: KeyboardEvent) => { R.keys[e.code] = false; };
    const lock = (e: Event) => { if (R.free) e.preventDefault(); };

    const onDown = (e: PointerEvent) => {
      if (blocked(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      R.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, on: false, moved: 0, touch: e.pointerType !== 'mouse' };
    };
    const onMove = (e: PointerEvent) => {
      R.mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      const drag = R.drag;
      if (!drag || e.pointerId !== drag.id) {
        if (e.pointerType === 'mouse' && R.ready) {
          if (blocked(e)) { R.hoverSat = -1; return; }
          R.hoverSat = R.trans ? -1 : hitSat(e.clientX, e.clientY);
          canvas.style.cursor = R.hoverSat >= 0 || hitRobot(e.clientX, e.clientY) || hitBuilding(e.clientX, e.clientY) >= 0 ? 'pointer' : 'grab';
        }
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      if (!drag.on) {
        if (drag.touch && !R.free ? Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4 : drag.moved > 5) { drag.on = true; canvas.style.cursor = 'grabbing'; }
        else return;
      }
      if (R.free) { R.freeTheta -= (e.clientX - drag.lx) * 0.006; R.freePhi = clamp(R.freePhi - (e.clientY - drag.ly) * 0.004, 0.45, 1.3); }
      else R.look.yawT = clamp(R.look.yawT - (e.clientX - drag.lx) * 0.0055, -1.05, 1.05);
      if (!drag.touch && !R.free) R.look.pitchT = clamp(R.look.pitchT + (e.clientY - drag.ly) * 0.003, -0.2, 0.35);
      drag.lx = e.clientX; drag.ly = e.clientY; R.look.last = R.time;
      if (!R.hintDone) { R.hintDone = true; store.setUI({ hintOn: false }); }
    };
    const onUp = (e: PointerEvent) => {
      const drag = R.drag;
      if (!drag || e.pointerId !== drag.id) return;
      const wasTap = !drag.on && drag.moved < 8 && e.type === 'pointerup';
      if (drag.on) R.look.last = R.time;
      canvas.style.cursor = 'grab';
      R.drag = null;
      if (wasTap && !blocked(e) && R.ready) {
        if (hitRobot(e.clientX, e.clientY)) cheer();
        else {
          const si = hitSat(e.clientX, e.clientY);
          if (si >= 0) openSection(si);
          else { const i = hitBuilding(e.clientX, e.clientY); if (i >= 0) goTo(i); }
        }
      }
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && R.trans) {
        bpRestore(); R.trans = null;
        document.body.classList.remove('leaving');
        document.documentElement.style.overflow = '';
        veil(0);
      }
    };

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    addEventListener('keydown', onKeyDown);
    addEventListener('keyup', onKeyUp);
    addEventListener('wheel', lock, { passive: false });
    addEventListener('touchmove', lock, { passive: false });
    addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    addEventListener('pageshow', onPageShow);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      removeEventListener('keydown', onKeyDown);
      removeEventListener('keyup', onKeyUp);
      removeEventListener('wheel', lock);
      removeEventListener('touchmove', lock);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      removeEventListener('pageshow', onPageShow);
      document.body.classList.remove('free', 'leaving');
      document.documentElement.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- first frame once every part has registered ---------- */
  const init = () => {
    if (B().filter(Boolean).length < N || S().filter(Boolean).length < store.satDefs.length || !store.robot || store.pipes.length < 5 || !store.bits) return false;
    resize();
    if (!R.L) return false;
    layoutRoads();
    // #wp etc. opens the city with that building finished
    const applyHash = () => {
      const i = PROJECTS.findIndex((p) => p.id === location.hash.slice(1));
      if (i < 0 || !R.L) return;
      const y = R.L.secs[i][0] + R.L.secs[i][1] * LIVE_AT;
      scrollTo(0, y);
      R.target = R.smooth = y;
      if (R.trans) R.trans.s = y;
    };
    if (store.returning) {
      // coming back from a topic blueprint: start as blueprint and turn back into clay
      veil(1);
      veilProgress(store, 1); // city positioned: fill the bar as the veil starts to dissolve
      R.trans = { dir: -1, t: 0, dur: 1.4, s: R.smooth };
    }
    if (location.hash) { applyHash(); setTimeout(applyHash, 60); }
    R.ready = true;
    return true;
  };

  /* ---------- per-frame ---------- */
  const updateFree = (dt: number) => {
    const { keys, fpPos, fpVel } = R;
    const fwd = R.tmp.set(-Math.sin(R.freeTheta), 0, -Math.cos(R.freeTheta));
    const right = R.tmp2.set(Math.cos(R.freeTheta), 0, -Math.sin(R.freeTheta));
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + store.joy.x;
    let iz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - store.joy.y;
    const iy = (keys.Space ? 1 : 0) - (keys.ShiftLeft || keys.ShiftRight ? 1 : 0) + store.upDown;
    const il = Math.hypot(ix, iz);
    if (il > 1) { ix /= il; iz /= il; }
    const want = new THREE.Vector3().addScaledVector(right, ix * 11).addScaledVector(fwd, iz * 11);
    want.y = clamp(iy, -1, 1) * 7;
    fpVel.lerp(want, 1 - Math.exp(-dt * 5));
    fpPos.addScaledVector(fpVel, dt);
    fpPos.x = clamp(fpPos.x, -28, 28);
    fpPos.z = clamp(fpPos.z, -28, 28);
    let minY = 1.6;
    for (const b of B()) if (Math.abs(fpPos.x - b.center.x) < b.size.x / 2 + 1 && Math.abs(fpPos.z - b.center.z) < b.size.z / 2 + 1) minY = Math.max(minY, b.top + 1.3);
    for (const s of S()) if (Math.hypot(fpPos.x - s.center.x, fpPos.z - s.center.z) < 2.6) minY = Math.max(minY, s.top + 1.1);
    if (R.enterT > 0) { R.enterT -= dt; if (!iy) fpPos.y = lerp(fpPos.y, 9, 1 - Math.exp(-dt * 2.5)); }
    fpPos.y = clamp(Math.max(fpPos.y, lerp(fpPos.y, minY, 1 - Math.exp(-dt * 10))), 1.6, 26);
    if (fpVel.lengthSq() > 9 && Math.random() < 0.6) store.bits!.spawn(fpPos.x - fpVel.x * 0.08, fpPos.y - 0.3, fpPos.z - fpVel.z * 0.08, 0, 0.3, 0, 0.7, C.pale, 0, 0.1);
    let best = -1;
    let bd = Infinity;
    B().forEach((b, i) => { const d = Math.hypot(fpPos.x - b.center.x, fpPos.z - b.center.z) - b.radius; if (d < 5 && d < bd) { bd = d; best = i; } });
    R.nearI = best;
  };

  const fitDist = (b: BuildingRT) => {
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    const f = Math.min(vf, hf);
    const H = b.top + 5.5;
    const size = Math.max(H * 1.1, b.radius * 2.6);
    return (size / 2 / Math.tan(f)) * (camera.aspect < 1 ? 1.08 : 1.3);
  };
  const orbitPose = (P: Pose, c: THREE.Vector3, a: number, elev: number, d: number, lookY: number) => {
    P.p.set(c.x + Math.cos(a) * Math.cos(elev) * d, Math.sin(elev) * d, c.z + Math.sin(a) * Math.cos(elev) * d);
    P.l.set(c.x, lookY, c.z);
    return P;
  };
  const poseCompile = (b: BuildingRT, v: number, P: Pose) => orbitPose(P, b.center, b.heroAngle + v * 0.9, lerp(0.24, 0.5, ease(v)), fitDist(b), (b.top + 5.5) * 0.42);
  const poseCeleb = (b: BuildingRT, w: number, P: Pose, cardShift = 0) => {
    const d = fitDist(b);
    orbitPose(P, b.center, b.heroAngle + 0.9 + w * 0.4, lerp(0.5, 0.62, w), lerp(d, d * 1.5, w), lerp((b.top + 5.5) * 0.42, b.top * 0.4, w));
    if (cardShift > 0) {
      if (innerWidth > 820) { R.r.subVectors(P.l, P.p).cross(UP).normalize(); P.l.addScaledVector(R.r, d * 0.2 * cardShift); }
      else P.l.y -= d * 0.16 * cardShift;
    }
    return P;
  };
  const hover = (b: BuildingRT) => new THREE.Vector3(b.center.x, b.top + 4.5, b.center.z);

  const updateTrans = (dt: number) => {
    const tr = R.trans;
    if (!tr) return;
    tr.t = Math.min(1, tr.t + dt / tr.dur);
    bpApply(tr.dir > 0 ? tr.t : 1 - tr.t);
    if (tr.dir > 0) {
      const b = tr.b!;
      const e = smoother(tr.t);
      const c = b.center;
      const d = R.tmp.subVectors(tr.from!, tr.lookFrom!);
      d.y = 0;
      d.normalize();
      R.desPos.set(c.x + d.x * (b.radius + 8), b.top * 0.55 + 3, c.z + d.z * (b.radius + 8)).lerp(tr.from!, 1 - e);
      R.desLook.set(c.x, b.top * 0.45, c.z).lerp(tr.lookFrom!, 1 - e);
      veil(smoother(clamp((tr.t - 0.62) / 0.32)));
      if (tr.t >= 1 && !tr.gone) {
        tr.gone = true;
        setFlag('bp-arrive');
        location.href = tr.href!;
      }
    } else {
      veil(1 - smoother(clamp(tr.t / 0.45)));
      if (tr.t >= 1) { bpRestore(); R.trans = null; veil(0); }
    }
  };

  useFrame((_, delta) => {
    if (!R.ready && !init()) return;
    const L = R.L!;
    const dt = Math.min(delta, 1 / 30);
    const time = (R.time += dt);
    const idle = reduced ? 0 : time; // clock for decorative idle motion; frozen with reduce motion
    store.clock.time = time;
    store.clock.dt = dt;
    const buildings = B();
    const robot = store.robot!;
    const bits = store.bits!;

    R.smooth += (R.target - R.smooth) * (1 - Math.exp(-dt * 7));
    if (Math.abs(R.target - R.smooth) < 0.5) R.smooth = R.target;
    const s = R.trans ? R.trans.s : R.free ? L.max : R.smooth; // free play: world frozen in its finished state
    const ti = L.secs.map(([top, h]) => clamp((s - top) / h));
    let active = -1;
    L.secs.forEach(([top, h], i) => { if (s >= top && s < top + h) active = i; });
    const tIntro = clamp(s / L.intro);
    const inOutro = s >= L.outro;
    const tOut = clamp((s - L.outro) / Math.max(1, L.max - L.outro));

    /* buildings */
    let compiledN = 0;
    buildings.forEach((b, i) => {
      const prev = b.ct;
      b.ct = clamp((ti[i] - T1) / (T2 - T1));
      setH(b, lerp(b.minY - 0.05, b.top + 0.3, ease(b.ct)));
      const building = b.ct > 0 && b.ct < 1;
      b.ring.visible = b.glow.visible = building;
      if (b.ct >= 1) compiledN++;
      const st = b.ct <= 0 ? '' : building ? 'building' : 'live';
      const txt = st === 'building' ? `Building ${Math.round(b.ct * 100)}%` : st === 'live' ? 'Live' : 'Blueprint';
      const el = store.dom.labels[i];
      if (b.txt !== txt && el) {
        b.txt = txt;
        el.className = 'label ' + st;
        el.querySelector('small')!.textContent = txt;
      }
      if (b.ct >= 1 && !b.done) { b.done = true; if (i === active && !reduced) burst(b); }
      if (b.ct < 1 && b.done) b.done = false;
      b.padMat.color.lerp(b.done ? PAD_LIVE : PAD_BP, Math.min(1, dt * 3));
      b.padLine.material.opacity = lerp(b.padLine.material.opacity, b.done ? 0 : 1, Math.min(1, dt * 3));
      b.v = Math.abs(b.ct - prev) / Math.max(dt, 1e-4);
    });
    store.pipes.forEach((P) => {
      const i = PROJECTS.findIndex((p) => p.id === P.id);
      P.k = clamp((ti[i] - T2) / 0.14);
      const n = Math.floor((P.total * P.k) / 6) * 6;
      P.tube.geometry.setDrawRange(0, n);
      P.tube.visible = n > 0;
      P.sleeves.forEach(([m, u]) => (m.visible = P.k >= u));
      const flow = smoother(clamp((P.k - 0.85) / 0.15));
      P.balls.forEach((m, j) => {
        m.visible = flow > 0;
        if (flow > 0) { m.position.copy(P.path.getPointAt(((idle * 2.2) / P.len + j / P.balls.length) % 1)); m.scale.setScalar(flow); }
      });
      const start = Math.floor(P.k * 160);
      P.dash.geometry.setDrawRange(start, 161 - start);
      P.dash.visible = start < 159;
    });

    /* satellites: road grows out, then the model draws itself in */
    const hovered = R.hoverSat >= 0 ? R.hoverSat : store.hoverSat;
    S().forEach((sat) => {
      const t = ti[sat.bi];
      const st = satStart(sat.j);
      const rp = smoother(clamp((t - (st - 0.016)) / 0.016));
      sat.road.visible = rp > 0;
      sat.road.scale.x = Math.max(1e-3, sat.roadLen * rp);
      const dm = sat.dash.material;
      dm.opacity = lerp(dm.opacity, rp >= 1 ? 0 : 0.9, Math.min(1, dt * 4));
      sat.dash.visible = dm.opacity > 0.02;
      sat.ct = clamp((t - st) / SAT_DUR);
      setSatH(sat, lerp(sat.minY - 0.05, sat.top + 0.2, ease(sat.ct)));
      if (sat.ct >= 1 && !sat.done) { sat.done = true; if (sat.bi === active) satPop(sat); }
      if (sat.ct < 1 && sat.done) sat.done = false;
      sat.padMat.color.lerp(sat.done ? PAD_LIVE : PAD_BP, Math.min(1, dt * 3));
      const pl = sat.padLine.material;
      pl.opacity = lerp(pl.opacity, hovered === sat.idx ? 1 : sat.done ? 0 : 1, Math.min(1, dt * 6));
      // skip draw calls that can't show: clay before it starts, blueprint lines after it's done
      const bp = !!R.trans;
      sat.solids.forEach((m) => (m.visible = bp || sat.ct > 0));
      sat.wireMat.visible = bp || sat.ct < 1;
    });

    /* robot path */
    const dp = R.dp;
    if (R.free) { updateFree(dt); dp.copy(R.fpPos); }
    else if (active >= 0) {
      const b = buildings[active];
      const t = ti[active];
      const from = active === 0 ? START : hover(buildings[active - 1]);
      const to = hover(b);
      if (t < T1) { const u = smoother(t / T1); dp.lerpVectors(from, to, u); dp.y += Math.sin(Math.PI * u) * 6; }
      else dp.copy(to);
    } else if (s < L.secs[0][0]) dp.copy(START);
    else { const u = smoother(clamp(tOut / 0.4)); dp.lerpVectors(hover(buildings[N - 1]), END, u); dp.y += Math.sin(Math.PI * u) * 4; }
    if (!R.free && R.returnT > 0) { R.returnT = Math.max(0, R.returnT - dt / 1.2); dp.lerpVectors(dp.clone(), R.fpReturnFrom, smoother(R.returnT)); }
    const vel = R.tmp.subVectors(dp, R.prevDp).divideScalar(Math.max(dt, 1e-4));
    R.prevDp.copy(dp);
    const rg = robot.group;
    rg.position.copy(dp);
    rg.position.y += Math.sin(idle * 2.2) * 0.25;
    rg.rotation.y = R.robotYaw;
    const spd = Math.hypot(vel.x, vel.z);
    if (spd > 1) {
      let dy = Math.atan2(vel.x, vel.z) - rg.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      rg.rotation.y += dy * Math.min(1, dt * 5);
    } else {
      let dy = Math.atan2(camera.position.x - rg.position.x, camera.position.z - rg.position.z) - rg.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      rg.rotation.y += dy * Math.min(1, dt * 2);
    }
    rg.rotation.x = lerp(rg.rotation.x, Math.min(spd * 0.02, 0.3), Math.min(1, dt * 5));
    rg.rotation.z = Math.sin(idle * 1.6) * 0.05;
    R.robotYaw = rg.rotation.y;
    if (R.joyT > 0) {
      R.joyT = Math.max(0, R.joyT - dt);
      const k = 1 - R.joyT / 1.3;
      rg.rotation.y = R.robotYaw + smoother(clamp(k / 0.7)) * Math.PI * 2;
      rg.position.y += Math.sin(clamp(k / 0.6) * Math.PI) * 1.4;
      const sq = 1 + Math.sin(k * Math.PI * 4) * 0.08 * (1 - k);
      rg.scale.set(0.62 / sq, 0.62 * sq, 0.62 / sq);
      robot.happy.visible = true; robot.eye.visible = false; robot.antBall.material.color.set(COL.yellow);
      if (R.joyT === 0) { robot.happy.visible = false; robot.eye.visible = true; robot.antBall.material.color.set(COL.navy); rg.scale.setScalar(0.62); }
    }

    /* building fx: clay bits fly off the build line, robot beams material down */
    const cb = active >= 0 ? buildings[active] : null;
    const beam = robot.beam;
    beam.visible = !!(cb && cb.ct > 0 && cb.ct < 1);
    if (beam.visible && cb) {
      const b = cb;
      const h = b.h;
      const hw = b.size.x / 2 + 0.1;
      const hd = b.size.z / 2 + 0.1;
      const rate = 18 + Math.min(150, b.v * 500);
      for (let i = 0, n = Math.min(8, Math.ceil(dt * rate)); i < n; i++) {
        const side = (Math.random() * 4) | 0;
        const u = Math.random() * 2 - 1;
        const x = side < 2 ? u * hw : side === 2 ? hw : -hw;
        const z = side < 2 ? (side === 0 ? hd : -hd) : u * hd;
        const out = 0.4 + Math.random() * 0.6;
        bits.spawn(b.center.x + x, h, b.center.z + z, (x / hw) * out, 1.2 + Math.random() * 1.8, (z / hd) * out, 0.7 + Math.random() * 0.6, Math.random() < 0.75 ? C.blue : C.yellow, 1.2, 0.09 + Math.random() * 0.08);
      }
      const src = rg.localToWorld(R.tmp2.set(0, -1.2, 0));
      for (let i = 0, n = Math.min(6, Math.ceil(dt * (14 + Math.min(80, b.v * 260)))); i < n; i++) {
        const tx = b.center.x + (Math.random() * 2 - 1) * hw;
        const tz = b.center.z + (Math.random() * 2 - 1) * hd;
        const LT = 0.55;
        bits.spawn(src.x, src.y, src.z, (tx - src.x) / LT, (h - src.y) / LT, (tz - src.z) / LT, LT, C.pale, 0, 0.08);
      }
      beam.position.copy(src);
      beam.scale.set(b.radius * 0.55, Math.max(0.5, src.y - h), b.radius * 0.55);
    }

    /* camera */
    const { desPos, desLook, INTRO, P1, P2 } = R;
    if (s < L.secs[0][0]) { desPos.copy(INTRO.p).multiplyScalar(lerp(1, 0.9, ease(tIntro))); desLook.copy(INTRO.l); }
    else if (active >= 0) {
      const b = buildings[active];
      const t = ti[active];
      if (t < T1) {
        const A = active === 0 ? { p: INTRO.p.clone().multiplyScalar(0.9), l: INTRO.l } : poseCeleb(buildings[active - 1], 1, P1);
        const Bp = poseCompile(b, 0, P2);
        const e = smoother(t / T1);
        desPos.lerpVectors(A.p, Bp.p, e);
        desPos.y += Math.sin(Math.PI * e) * 8;
        desLook.lerpVectors(A.l, Bp.l, e).lerp(dp, Math.sin(Math.PI * e) * 0.6);
      } else if (t < T2) { const P = poseCompile(b, (t - T1) / (T2 - T1), P1); desPos.copy(P.p); desLook.copy(P.l); }
      else { const P = poseCeleb(b, smoother((t - T2) / (1 - T2)), P1, smoother(clamp((t - T2) / 0.12))); desPos.copy(P.p); desLook.copy(P.l); }
    } else {
      const a = 0.8 + tOut * 2.4;
      const r = lerp(36, 58, ease(tOut));
      P2.p.set(Math.cos(a) * r, lerp(28, 40, tOut), Math.sin(a) * r);
      P2.l.set(0, 2, 0);
      const A = poseCeleb(buildings[N - 1], 1, P1);
      const e = smoother(clamp(tOut / 0.35));
      desPos.lerpVectors(A.p, P2.p, e);
      desLook.lerpVectors(A.l, P2.l, e);
    }
    if (R.free) {
      const r = camera.aspect < 1 ? 26 : 20;
      desLook.copy(R.fpPos);
      desLook.y += 0.6;
      desPos.copy(desLook).add(R.off.setFromSpherical(R.sph.set(r, R.freePhi, R.freeTheta)));
    }
    updateTrans(dt);
    R.mouseS.lerp(R.mouse, Math.min(1, dt * 3));
    desPos.x += R.mouseS.x * 1.4;
    desPos.y += R.mouseS.y;
    const kk = 1 - Math.exp(-dt * 6);
    if (R.snapCam) { R.camPos.copy(desPos); R.camLook.copy(desLook); R.snapCam = false; }
    R.camPos.lerp(desPos, kk);
    R.camLook.lerp(desLook, kk);
    const look = R.look;
    if (!R.drag && time - look.last > 1.8) { look.yawT *= Math.exp(-dt * 1.6); look.pitchT *= Math.exp(-dt * 1.6); }
    look.yaw = lerp(look.yaw, look.yawT, 1 - Math.exp(-dt * 8));
    look.pitch = lerp(look.pitch, look.pitchT, 1 - Math.exp(-dt * 8));
    R.sph.setFromVector3(R.off.subVectors(R.camPos, R.camLook));
    R.sph.theta += look.yaw;
    R.sph.phi = clamp(R.sph.phi - look.pitch, 0.15, 1.48);
    camera.position.copy(R.camLook).add(R.off.setFromSpherical(R.sph));
    camera.lookAt(R.camLook);
    camera.updateMatrixWorld();

    /* robot speech bubble + drag hint */
    R.bubbleT = Math.max(0, R.bubbleT - dt);
    const bub = store.dom.bubble;
    if (bub) {
      bub.classList.toggle('show', R.bubbleT > 0);
      if (R.bubbleT > 0) {
        const p = R.tmp.copy(rg.position);
        p.y += 1.5;
        p.project(camera);
        bub.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2) * innerWidth}px,${((1 - p.y) / 2) * innerHeight - 6}px)`;
      }
    }
    if (!R.hintDone && active >= 0 && ti[active] > 0.3) {
      if (R.hintShownAt < 0) {
        R.hintShownAt = time;
        store.setUI({ hintOn: true, hint: matchMedia('(pointer:coarse)').matches ? 'Swipe sideways to look around · tap the robot' : 'Drag to look around · click the robot' });
      } else if (time - R.hintShownAt > 7) { R.hintDone = true; store.setUI({ hintOn: false }); }
    }

    /* misc fx */
    for (let i = R.shocks.length - 1; i >= 0; i--) {
      const sh = R.shocks[i];
      sh.t += dt;
      const k = sh.t / 1.3;
      sh.m.scale.setScalar(1 + k * 22);
      sh.m.material.opacity = Math.max(0, 1 - k) * 0.7;
      if (k >= 1) { scene.remove(sh.m); sh.m.geometry.dispose(); sh.m.material.dispose(); R.shocks.splice(i, 1); }
    }
    const prog = buildings.reduce((a, b) => a + b.ct, 0) / N;
    if (store.grid && !R.trans) (store.grid.material as THREE.Material).opacity = 0.14 - 0.09 * prog;
    bits.update(dt);

    /* labels (projected HTML, like CSS2DRenderer) */
    const wrap = store.dom.labelsWrap;
    if (wrap) wrap.style.opacity = String(R.free ? 1 : inOutro ? clamp(1 - tOut * 3) : clamp(tIntro * 2.5 - 0.6));
    buildings.forEach((b, i) => {
      const el = store.dom.labels[i];
      if (!el) return;
      const hide = innerWidth <= 820 && i !== (R.free ? R.nearI : active);
      const p = R.tmp.set(b.center.x, b.top + 1.4, b.center.z).project(camera);
      const vis = !hide && p.z >= -1 && p.z <= 1;
      el.style.display = vis ? '' : 'none';
      if (vis) {
        el.style.transform = `translate(-50%,-50%) translate(${((p.x + 1) / 2) * innerWidth}px,${((1 - p.y) / 2) * innerHeight}px)`;
        el.style.zIndex = String(Math.round((1 - p.z) * 1e5));
      }
    });

    /* satellite name tags: hovered one, plus the active building's finished ones on wide screens */
    const wideScreen = innerWidth > 820;
    S().forEach((sat) => {
      const el = store.dom.satLabels[sat.idx];
      if (!el) return;
      const show = !R.trans && (hovered === sat.idx || (wideScreen && !R.free && sat.bi === active && sat.done));
      el.classList.toggle('show', show);
      el.classList.toggle('hot', hovered === sat.idx);
      const p = R.tmp.set(sat.center.x, sat.top + 0.75, sat.center.z).project(camera);
      const vis = p.z >= -1 && p.z <= 1;
      el.style.display = vis ? '' : 'none';
      if (vis) el.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2) * innerWidth}px,${((1 - p.y) / 2) * innerHeight}px)`;
    });

    /* DOM */
    const d = store.dom;
    const heroO = clamp(1 - tIntro * 1.8);
    if (d.hero) { d.hero.style.opacity = String(heroO); d.hero.style.pointerEvents = heroO > 0.2 ? '' : 'none'; }
    if (d.herofade) d.herofade.style.opacity = String(heroO);
    if (d.cue) d.cue.style.opacity = String(clamp(1 - tIntro * 4));
    if (d.dots) d.dots.style.opacity = String(clamp(tIntro * 2.5 - 0.6));
    const showCard = (i: number) => (R.free ? i === R.nearI : i === active && ti[i] >= 0.8);
    const key = `${R.free}|${R.nearI}|${active}|${active >= 0 && ti[active] >= 0.8}|${compiledN}|${inOutro && tOut > 0.3}|${buildings.map((b) => b.ct >= 1).join()}`;
    if (key !== R.lastUI) {
      R.lastUI = key;
      store.setUI({
        active,
        card: PROJECTS.findIndex((_, i) => showCard(i)),
        done: buildings.map((b) => b.ct >= 1),
        pct: Math.round((compiledN / N) * 100),
        outro: inOutro && tOut > 0.3,
      });
    }
  }, -1);

  return null;
}
