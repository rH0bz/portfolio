'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Cyl, Sph } from '@/lib/geometry';
import { COL } from './models';
import type { CityStore, PipeRT } from './store';

/* Glass pipes that grow from each building to the hub once it is built, then carry balls. */

const PY = 0.55;
const ROUTES: Record<string, [number, number][]> = {
  wp: [[-12, -10], [-3, -10], [-3, -3]],
  toolkit: [[-1, -17], [-1, -3]],
  laravel: [[11, -11], [11, -3], [3, -3]],
  hubspot: [[11, 11], [3, 11], [3, 3]],
  shopify: [[-11, 11], [-11, 3], [-3, 3]],
};

function pipePath(pts: THREE.Vector3[], r = 1.4) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cur = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (i < pts.length - 1) {
      const n = pts[i + 1];
      const d1 = p.clone().sub(cur).normalize();
      const d2 = n.clone().sub(p).normalize();
      const a = p.clone().addScaledVector(d1, -r);
      const b = p.clone().addScaledVector(d2, r);
      path.add(new THREE.LineCurve3(cur, a));
      path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b));
      cur = b;
    } else path.add(new THREE.LineCurve3(cur, p.clone()));
  }
  return path;
}

export function Pipes({ store }: { store: CityStore }) {
  const shared = useMemo(
    () => ({
      glass: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.42, depthWrite: false }),
      sleeve: new THREE.MeshStandardMaterial({ color: COL.white, roughness: 0.5 }),
      ball: new THREE.MeshStandardMaterial({ color: COL.ball, roughness: 0.4 }),
      sleeveGeo: Cyl(0.44, 0.44, 0.7, 24),
      ballGeo: Sph(0.2, 14, 10),
    }),
    [],
  );
  return (
    <>
      {Object.entries(ROUTES).map(([id, r]) => (
        <Pipe key={id} id={id} route={r} shared={shared} store={store} />
      ))}
    </>
  );
}

type Shared = { glass: THREE.Material; sleeve: THREE.Material; ball: THREE.Material; sleeveGeo: THREE.BufferGeometry; ballGeo: THREE.BufferGeometry };

function Pipe({ id, route, shared, store }: { id: string; route: [number, number][]; shared: Shared; store: CityStore }) {
  const d = useMemo(() => {
    const path = pipePath(route.map(([x, z]) => new THREE.Vector3(x, PY, z)));
    const len = path.getLength();
    const tubeGeo = new THREE.TubeGeometry(path, Math.ceil(len * 6), 0.34, 16, false);
    const up = new THREE.Vector3(0, 1, 0);
    const sleeves: { u: number; pos: THREE.Vector3; quat: THREE.Quaternion }[] = [];
    for (let s = 2.2; s < len - 1; s += 4.2) {
      const u = s / len;
      sleeves.push({ u, pos: path.getPointAt(u), quat: new THREE.Quaternion().setFromUnitVectors(up, path.getTangentAt(u)) });
    }
    const dash = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(path.getSpacedPoints(160)),
      new THREE.LineDashedMaterial({ color: COL.blue, dashSize: 0.45, gapSize: 0.3, transparent: true, opacity: 0.9 }),
    );
    dash.computeLineDistances();
    return { path, len, tubeGeo, sleeves, nBalls: Math.max(4, Math.round(len / 2.6)), dash };
  }, [route]);

  const tubeRef = useRef<THREE.Mesh>(null);
  const sleeveRefs = useRef<THREE.Mesh[]>([]);
  const ballRefs = useRef<THREE.Mesh[]>([]);

  useLayoutEffect(() => {
    const P: PipeRT = {
      id, path: d.path, len: d.len, tube: tubeRef.current!, total: d.tubeGeo.index!.count,
      sleeves: d.sleeves.map((s, k) => [sleeveRefs.current[k], s.u]),
      balls: ballRefs.current.slice(0, d.nBalls), dash: d.dash, k: 0,
    };
    store.pipes.push(P);
    return () => {
      store.pipes.splice(store.pipes.indexOf(P), 1);
    };
  }, [id, d, store]);

  return (
    <>
      <mesh ref={tubeRef} geometry={d.tubeGeo} material={shared.glass} renderOrder={2} />
      {d.sleeves.map((s, k) => (
        <mesh key={k} ref={(el) => { if (el) sleeveRefs.current[k] = el; }} geometry={shared.sleeveGeo} material={shared.sleeve} position={s.pos} quaternion={s.quat} castShadow />
      ))}
      {Array.from({ length: d.nBalls }, (_, k) => (
        <mesh key={k} ref={(el) => { if (el) ballRefs.current[k] = el; }} geometry={shared.ballGeo} material={shared.ball} visible={false} />
      ))}
      <primitive object={d.dash} />
    </>
  );
}
