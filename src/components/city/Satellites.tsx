'use client';

/* Topic-section "satellites": a small clay version of each topic page's section models, on a round pad
   next to its building, joined to it by a road. They stay blueprint line art until their building is
   Live, then draw themselves in one by one. Clicking one opens the topic page at that section. */

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { KitProvider, type Kit } from '@/three/kit';
import { Cyl, circlePts } from '@/lib/geometry';
import { MODELS } from '@/components/topic/models';
import { cityEdges } from './Building';
import { COL } from './models';
import type { SatDef } from './satData';
import type { CityStore, SatRT } from './store';

const PAD_R = 1.75;
const PAD_TOP = 0.1;
const FIT_W = 2.7; // max footprint of a scaled model
const FIT_H = 3.2; // max height

export function setSatH(s: SatRT, h: number) {
  s.h = h;
  s.solid.constant = h;
  s.wire.constant = -h;
}

export function Satellites({ store }: { store: CityStore }) {
  const shared = useMemo(() => {
    const road = new THREE.BoxGeometry(1, 0.04, 0.5);
    road.translate(0.5, 0.02, 0); // grows from its start point along +x
    return {
      pad: Cyl(PAD_R, PAD_R, PAD_TOP, 40),
      ring: new THREE.BufferGeometry().setFromPoints(circlePts(0, 0, 0, PAD_R + 0.2, 48, 'xz')),
      road,
      roadMat: new THREE.MeshStandardMaterial({ color: 0xe3ebf4, roughness: 0.9 }),
    };
  }, []);
  return (
    <>
      {store.satDefs.map((d) => (
        <Satellite key={d.idx} d={d} store={store} shared={shared} />
      ))}
    </>
  );
}

type Shared = { pad: THREE.BufferGeometry; ring: THREE.BufferGeometry; road: THREE.BufferGeometry; roadMat: THREE.Material };

function Satellite({ d, store, shared }: { d: SatDef; store: CityStore; shared: Shared }) {
  const planes = useMemo(() => ({ solid: new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.05), wire: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05) }), []);
  const solids = useMemo<THREE.Material[]>(() => [], []);
  const wireMat = useMemo(() => new THREE.LineBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.85, clippingPlanes: [planes.wire] }), [planes]);
  const kit = useMemo<Kit>(() => ({
    material: (color, o) => {
      const m = new THREE.MeshStandardMaterial({
        color, roughness: o.rough ?? 0.62, metalness: 0, clippingPlanes: [planes.solid],
        emissive: o.animated && o.noWire ? color : 0, emissiveIntensity: 0,
        transparent: !!o.glass, opacity: o.glass ? 0.28 : 1, depthWrite: !o.glass, side: o.glass ? THREE.DoubleSide : THREE.FrontSide,
      });
      solids.push(m);
      return m;
    },
    edges: cityEdges,
    wireMats: [wireMat],
    shadows: false, // keeps 24 extra models cheap
    clock: store.clock,
  }), [planes, solids, wireMat, store]);

  const Model = MODELS[d.obj];
  const [cx, cz] = d.pos;
  const model = useRef<THREE.Group>(null);
  const padMat = useRef<THREE.MeshStandardMaterial>(null);
  const padLine = useRef<THREE.LineLoop<THREE.BufferGeometry, THREE.LineDashedMaterial>>(null);
  const road = useRef<THREE.Group>(null);
  const dash = useMemo(() => new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]),
    new THREE.LineDashedMaterial({ color: COL.blue, dashSize: 0.35, gapSize: 0.25, transparent: true, opacity: 0.9 })), []);

  useLayoutEffect(() => {
    // fit the topic model onto its pad: scale to size, centre it, stand it on the pad
    const g = model.current!;
    const box = new THREE.Box3();
    g.updateMatrixWorld(true);
    const size = box.setFromObject(g).getSize(new THREE.Vector3());
    g.scale.setScalar(Math.min(FIT_W / Math.max(size.x, size.z), FIT_H / size.y));
    g.updateMatrixWorld(true);
    box.setFromObject(g);
    g.position.set(cx - (box.min.x + box.max.x) / 2, PAD_TOP - box.min.y, cz - (box.min.z + box.max.z) / 2);
    g.updateMatrixWorld(true);
    box.setFromObject(g);
    padLine.current!.computeLineDistances();

    const s: SatRT = {
      idx: d.idx, bi: d.bi, j: d.j, label: d.label, href: d.href,
      center: new THREE.Vector3(cx, 0, cz), top: box.max.y, minY: Math.max(0, box.min.y),
      hitBox: new THREE.Box3(new THREE.Vector3(cx - PAD_R, 0, cz - PAD_R), new THREE.Vector3(cx + PAD_R, box.max.y + 0.3, cz + PAD_R)),
      solid: planes.solid, wire: planes.wire, solids, wireMat,
      padMat: padMat.current!, padLine: padLine.current!, road: road.current!, dash, roadLen: 0,
      h: 0, ct: 0, done: false,
    };
    setSatH(s, s.minY - 0.05);
    store.sats[d.idx] = s;
    return () => {
      store.sats[d.idx] = undefined;
    };
  }, [d, cx, cz, planes, solids, wireMat, dash, store]);

  return (
    <>
      <group ref={model}>
        <KitProvider value={kit}>
          <Model A={d.accent} />
        </KitProvider>
      </group>
      <mesh geometry={shared.pad} position={[cx, PAD_TOP / 2, cz]} receiveShadow>
        <meshStandardMaterial ref={padMat} color={0xd3e2fb} roughness={1} transparent opacity={0.9} />
      </mesh>
      <lineLoop ref={padLine} geometry={shared.ring} position={[cx, PAD_TOP + 0.01, cz]}>
        <lineDashedMaterial color={COL.blue} dashSize={0.3} gapSize={0.2} transparent />
      </lineLoop>
      {/* road from the building to this pad; laid out by the director once the building is measured */}
      <group ref={road} visible={false}>
        <mesh geometry={shared.road} material={shared.roadMat} receiveShadow />
      </group>
      <primitive object={dash} />
    </>
  );
}
