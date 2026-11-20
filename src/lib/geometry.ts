import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** Rounded box. Remembers its plain box size so blueprint edges stay clean. */
export const RB = (w: number, h: number, d: number, r = 0.14) => {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  g.userData.box = [w, h, d];
  return g;
};
export const Cyl = (a: number, b: number, h: number, s = 32, open = false, ts = 0, tl = Math.PI * 2) =>
  new THREE.CylinderGeometry(a, b, h, s, 1, open, ts, tl);
export const Sph = (r: number, w = 24, h = 16, ...rest: number[]) => new THREE.SphereGeometry(r, w, h, ...rest);
export const Tor = (r: number, t: number, rs = 12, ts = 48, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, rs, ts, arc);
export const Cone = (r: number, h: number, s = 32) => new THREE.ConeGeometry(r, h, s);

export function gearGeo(rOut: number, rIn: number, n: number, depth: number) {
  const s = new THREE.Shape();
  const q = (Math.PI * 2) / n;
  for (let i = 0; i < n; i++) {
    const a = i * q;
    const P = (r: number, t: number): [number, number] => [Math.cos(t) * r, Math.sin(t) * r];
    [P(rIn, a), P(rOut, a + q * 0.15), P(rOut, a + q * 0.5), P(rIn, a + q * 0.65)].forEach((p, k) =>
      i === 0 && k === 0 ? s.moveTo(...p) : s.lineTo(...p),
    );
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn * 0.35, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 6 });
  g.center();
  return g;
}

export function arcGeo(rOut: number, rIn: number, a0: number, a1: number, depth: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, a0, a1, false);
  if (rIn > 0) s.absarc(0, 0, rIn, a1, a0, true);
  else s.lineTo(0, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function shapeGeo(pts: [number, number][], depth: number, bevel = 0.1) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  g.center();
  return g;
}

/** "C" ring used by the React building on the city. */
export function cRingGeo() {
  const cs = new THREE.Shape();
  const gp = 0.45;
  cs.absarc(0, 0, 3.9, gp, Math.PI * 2 - gp, false);
  cs.absarc(0, 0, 2.5, Math.PI * 2 - gp, gp, true);
  cs.closePath();
  const g = new THREE.ExtrudeGeometry(cs, { depth: 1, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3, curveSegments: 32 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Points on a circle (for dots / rings drawn as line loops). */
export const circlePts = (cx: number, cy: number, cz: number, r: number, n: number, plane: 'xy' | 'xz' = 'xy') =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return plane === 'xy'
      ? new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz)
      : new THREE.Vector3(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
  });

export const lineGeo = (pts: THREE.Vector3[] | [number, number, number][]) =>
  new THREE.BufferGeometry().setFromPoints(pts.map((p) => (Array.isArray(p) ? new THREE.Vector3(...p) : p)));
