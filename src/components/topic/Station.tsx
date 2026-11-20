'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { KitProvider, Part, type Kit } from '@/three/kit';
import { RB, circlePts, lineGeo } from '@/lib/geometry';
import { pad2 } from '@/lib/math';
import type { ModelKey } from '@/content/topics';
import { Loop, Seg, lineMats } from './lines';
import { MODELS, NV, W, Y } from './models';
import { INK, SP, type Callout, type StationRT, type TopicStore } from './store';
import { GroundText, TextSprite } from './text';

/* One section of the blueprint street: a model on its plinth that draws itself in (clipping planes),
   numbered callouts, dimension lines and the section number. */

export function setH(o: StationRT, h: number) {
  o.reveal.constant = h;
  o.ghost.constant = -h;
  o.ring.position.y = h;
  o.glow.position.y = h;
  o.h = h;
}

function edgesFor(geo: THREE.BufferGeometry, wa?: number) {
  if (geo.userData.box) return new THREE.EdgesGeometry(new THREE.BoxGeometry(...(geo.userData.box as [number, number, number])));
  if (geo instanceof THREE.SphereGeometry) {
    const p = geo.parameters;
    return new THREE.EdgesGeometry(new THREE.SphereGeometry(p.radius, 14, 8, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength), 1);
  }
  return new THREE.EdgesGeometry(geo, wa ?? 25);
}

interface Props {
  i: number;
  obj: ModelKey;
  notes: string[];
  accent: number;
  hi: number;
  store: TopicStore;
}

export function Station({ i, obj, notes, accent, hi, store }: Props) {
  const x = i * SP;
  const planes = useMemo(() => ({ reveal: new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.05), ghost: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05) }), []);
  const kit = useMemo<Kit>(() => {
    const wire = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.95, clippingPlanes: [planes.reveal] });
    const faint = new THREE.LineBasicMaterial({ color: 0xbcd4ff, transparent: true, opacity: 0.16, clippingPlanes: [planes.ghost] });
    // colour decides the fill: accent → highlight tint, yellow → white tint, navy → faint, rest → line art only
    const fillOf = (c: number): [number, number] => (c === accent ? [hi, 0.3] : c === Y ? [INK, 0.22] : c === NV ? [INK, 0.14] : [INK, 0.055]);
    return {
      material: (c) => {
        const [col, op] = fillOf(c);
        return new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: [planes.reveal] });
      },
      edges: edgesFor,
      wireMats: [wire, faint],
      shadows: false,
      clock: store.clock,
    };
  }, [planes, accent, hi, store]);

  const Model = MODELS[obj] ?? MODELS.browser;
  const groupRef = useRef<THREE.Group>(null);
  const [box, setBox] = useState<THREE.Box3 | null>(null);
  useLayoutEffect(() => {
    groupRef.current!.updateMatrixWorld(true);
    setBox(new THREE.Box3().setFromObject(groupRef.current!));
  }, []);

  return (
    <>
      <group ref={groupRef} position={[x, 0, 0]}>
        <KitProvider value={kit}>
          <Part geo={RB(11, 0.4, 8.5, 0.2)} color={W} p={[0, 0.2, 0]} />
          <Model A={accent} />
        </KitProvider>
      </group>
      {box && <StationFx i={i} x={x} box={box} notes={notes} hi={hi} planes={planes} store={store} />}
    </>
  );
}

function StationFx({ i, x, box, notes, hi, planes, store }: { i: number; x: number; box: THREE.Box3; notes: string[]; hi: number; planes: { reveal: THREE.Plane; ghost: THREE.Plane }; store: TopicStore }) {
  const size = useMemo(() => box.getSize(new THREE.Vector3()), [box]);
  const top = box.max.y;
  const hw = size.x / 2 + 0.5;
  const hd = size.z / 2 + 0.5;
  const ringGeo = useMemo(() => lineGeo([[-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd]]), [hw, hd]);
  const ringRef = useRef<THREE.LineLoop>(null);
  const glowRef = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);

  /* infographic callouts: anchor dot → elbow leader → numbered label */
  const mx = box.max.x;
  const spots: [[number, number, number], [number, number]][] = [
    [[mx - size.x * 0.28, top * 0.88, 0], [mx + 0.6, top + 1.2]],
    [[mx - 0.4, top * 0.5, 0], [mx + 1, top * 0.55 + 0.4]],
    [[mx - size.x * 0.22, 0.7, box.max.z * 0.6], [mx + 0.6, 1.1]],
  ];
  const calloutMats = useMemo(() => notes.map(() => new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0, depthTest: false })), [notes]);
  const calloutGroups = useRef<THREE.Group[]>([]);
  const calloutSprites = useRef<THREE.Sprite[]>([]);

  useLayoutEffect(() => {
    const callouts: Callout[] = notes.map((_, n) => ({ mat: calloutMats[n], group: calloutGroups.current[n], sprite: calloutSprites.current[n] }));
    const o: StationRT = {
      i, x, reveal: planes.reveal, ghost: planes.ghost, box, size, top,
      ring: ringRef.current!, glow: glowRef.current!, callouts, h: -0.05, ct: -1, v: 0, done: false, doneT: 0,
    };
    setH(o, -0.05);
    store.stations[i] = o;
    return () => {
      store.stations[i] = undefined;
    };
  }, [i, x, box, size, top, planes, notes, calloutMats, store]);

  /* dimension lines */
  const { LINE, LINE_SOFT } = lineMats();
  const x0 = box.min.x;
  const x1 = box.max.x;
  const zf = 5.4;
  const xl = x0 - 1.4;
  const center = useMemo(() => {
    const l = new THREE.Line(lineGeo([[x, 0.04, -6.5], [x, 0.04, 8.6]]), new THREE.LineDashedMaterial({ color: INK, dashSize: 0.9, gapSize: 0.25, transparent: true, opacity: 0.3 }));
    l.computeLineDistances();
    return l;
  }, [x]);

  return (
    <>
      <lineLoop ref={ringRef} geometry={ringGeo} position={[x, 0, 0]} visible={false}>
        <lineBasicMaterial color={hi} />
      </lineLoop>
      <mesh ref={glowRef} rotation-x={-Math.PI / 2} position={[x, 0, 0]} visible={false}>
        <planeGeometry args={[hw * 2, hd * 2]} />
        <meshBasicMaterial color={INK} transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {notes.map((txt, n) => {
        const [a, [lx, ly]] = spots[n];
        return (
          <group key={n}>
            <group ref={(el) => { if (el) calloutGroups.current[n] = el; }} visible={false}>
              <Seg pts={[a, [lx - 0.9, ly, a[2]], [lx - 0.9, ly, a[2]], [lx, ly, a[2]]]} mat={calloutMats[n]} />
              <Loop pts={circlePts(a[0], a[1], a[2], 0.22, 20)} mat={calloutMats[n]} />
            </group>
            <TextSprite ref={(el) => { if (el) calloutSprites.current[n] = el; }} text={txt} h={0.82} box num={String(n + 1)}
              position={[lx, ly, a[2]]} center={[0, 0.5]} opacity={0} depthTest={false} renderOrder={5} visible={false} />
          </group>
        );
      })}

      <Seg pts={[[x0, 0.05, 4.9], [x0, 0.05, zf + 0.4], [x1, 0.05, 4.9], [x1, 0.05, zf + 0.4], [x0, 0.05, zf], [x1, 0.05, zf], [x0, 0.05, zf], [x0 + 0.45, 0.05, zf - 0.2], [x0, 0.05, zf], [x0 + 0.45, 0.05, zf + 0.2], [x1, 0.05, zf], [x1 - 0.45, 0.05, zf - 0.2], [x1, 0.05, zf], [x1 - 0.45, 0.05, zf + 0.2]]} mat={LINE} />
      <TextSprite text={`W ${(x1 - x0).toFixed(1)} m`} h={0.5} position={[(x0 + x1) / 2, 0.4, zf + 0.6]} />
      <Seg pts={[[x0 - 0.2, 0, 0], [xl - 0.4, 0, 0], [x0 - 0.2, top, 0], [xl - 0.4, top, 0], [xl, 0, 0], [xl, top, 0], [xl, top, 0], [xl - 0.2, top - 0.45, 0], [xl, top, 0], [xl + 0.2, top - 0.45, 0], [xl, 0, 0], [xl - 0.2, 0.45, 0], [xl, 0, 0], [xl + 0.2, 0.45, 0]]} mat={LINE_SOFT} />
      {([[-6, -4.75], [6, -4.75], [-6, 4.75], [6, 4.75]] as [number, number][]).map(([cx, cz]) => (
        <Seg key={`${cx}${cz}`} pts={[[x + cx - 0.7, 0.04, cz], [x + cx + 0.7, 0.04, cz], [x + cx, 0.04, cz - 0.7], [x + cx, 0.04, cz + 0.7]]} mat={LINE} />
      ))}
      <Loop pts={circlePts(x, 0.04, 7.5, 1.1, 48, 'xz')} mat={LINE} />
      <TextSprite text={pad2(i + 1)} h={0.5} position={[x, 0.3, 7.5]} />
      <GroundText text={pad2(i + 1)} w={7} x={x - 10} z={1.5} />
      <primitive object={center} />
    </>
  );
}
