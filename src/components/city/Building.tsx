'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { KitProvider, type Kit } from '@/three/kit';
import { lineGeo } from '@/lib/geometry';
import { COL, type Project } from './models';
import type { BuildingRT, CityStore } from './store';

export function setH(b: BuildingRT, h: number) {
  b.h = h;
  b.solid.constant = h;
  b.wire.constant = -h;
  b.ring.position.y = h;
  b.glow.position.y = h;
}

/** City edges: rounded boxes get clean box edges, everything else uses its own edges. */
export const cityEdges = (geo: THREE.BufferGeometry, wa?: number) =>
  new THREE.EdgesGeometry(geo.userData.box ? new THREE.BoxGeometry(...(geo.userData.box as [number, number, number])) : geo, wa ?? 25);

interface Measure {
  box: THREE.Box3;
  size: THREE.Vector3;
  center: THREE.Vector3;
}

export function Building({ i, p, store }: { i: number; p: Project; store: CityStore }) {
  const planes = useMemo(
    () => ({ solid: new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.05), wire: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05) }),
    [],
  );
  const kit = useMemo<Kit>(() => {
    const wireMat = new THREE.LineBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.85, clippingPlanes: [planes.wire] });
    return {
      material: (color, o) =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: o.rough ?? 0.62,
          metalness: 0,
          clippingPlanes: [planes.solid],
          clipShadows: true,
          emissive: o.animated && o.noWire ? color : 0,
          emissiveIntensity: 0,
          transparent: !!o.glass,
          opacity: o.glass ? 0.28 : 1,
          depthWrite: !o.glass,
          side: o.glass ? THREE.DoubleSide : THREE.FrontSide,
        }),
      edges: cityEdges,
      wireMats: [wireMat],
      shadows: true,
      clock: store.clock,
    };
  }, [planes, store]);

  const groupRef = useRef<THREE.Group>(null);
  const [m, setM] = useState<Measure | null>(null);
  useLayoutEffect(() => {
    const g = groupRef.current!;
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g);
    const size = box.getSize(new THREE.Vector3());
    const center = new THREE.Vector3((box.min.x + box.max.x) / 2, 0, (box.min.z + box.max.z) / 2);
    setM({ box, size, center });
  }, []);

  return (
    <>
      <group ref={groupRef} position={[p.pos[0], 0, p.pos[1]]}>
        <KitProvider value={kit}>
          <p.Model />
        </KitProvider>
      </group>
      {m && <BuildingFx i={i} p={p} m={m} planes={planes} store={store} />}
    </>
  );
}

/** Blueprint pad under the building + the scan ring/glow that rides up while it compiles. */
function BuildingFx({ i, p, m, planes, store }: { i: number; p: Project; m: Measure; planes: { solid: THREE.Plane; wire: THREE.Plane }; store: CityStore }) {
  const { box, size, center } = m;
  const hw = size.x / 2 + 0.6;
  const hd = size.z / 2 + 0.6;
  const geos = useMemo(() => {
    const pad = new THREE.PlaneGeometry(size.x + 3, size.z + 3);
    return {
      pad,
      padEdges: new THREE.EdgesGeometry(pad),
      ring: lineGeo([[-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd]]),
      glow: new THREE.PlaneGeometry(hw * 2, hd * 2),
    };
  }, [size, hw, hd]);
  const ringRef = useRef<THREE.LineLoop>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const padMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const padLineRef = useRef<THREE.LineSegments<THREE.BufferGeometry, THREE.LineDashedMaterial>>(null);

  useLayoutEffect(() => {
    padLineRef.current!.computeLineDistances();
    const b: BuildingRT = {
      i, p, solid: planes.solid, wire: planes.wire, box, size, center,
      radius: Math.max(size.x, size.z) / 2,
      top: box.max.y,
      minY: Math.max(0, box.min.y),
      h: -0.05,
      heroAngle: p.hero ?? Math.atan2(center.z, center.x),
      ring: ringRef.current!, glow: glowRef.current!, padMat: padMatRef.current!, padLine: padLineRef.current!,
      ct: 0, done: false, v: 0, txt: '',
    };
    setH(b, -0.05);
    store.buildings[i] = b;
    return () => {
      store.buildings[i] = undefined;
    };
  }, [i, p, planes, box, size, center, store]);

  return (
    <>
      <mesh geometry={geos.pad} rotation-x={-Math.PI / 2} position={[center.x, 0.02, center.z]} receiveShadow>
        <meshStandardMaterial ref={padMatRef} color={0xd3e2fb} roughness={1} transparent opacity={0.9} />
        <lineSegments ref={padLineRef} geometry={geos.padEdges}>
          <lineDashedMaterial color={COL.blue} dashSize={0.5} gapSize={0.3} transparent />
        </lineSegments>
      </mesh>
      <lineLoop ref={ringRef} geometry={geos.ring} position={[center.x, 0, center.z]} visible={false}>
        <lineBasicMaterial color={COL.blue} />
      </lineLoop>
      <mesh ref={glowRef} geometry={geos.glow} rotation-x={-Math.PI / 2} position={[center.x, 0, center.z]} visible={false}>
        <meshBasicMaterial color={COL.blue} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
