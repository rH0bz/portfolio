'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Cyl, RB, Sph, Tor } from '@/lib/geometry';
import { COL } from './models';
import type { CityStore } from './store';

/* The little robot drone that flies from building to building, plus its build beam. */

const rm = (color: number, o: { r?: number; e?: number; ei?: number } = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.45, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 0 });

export function Robot({ store }: { store: CityStore }) {
  const m = useMemo(
    () => ({
      head: rm(0xf7f9fc),
      visor: rm(COL.navy, { r: 0.25 }),
      eye: rm(0xffffff, { e: 0xffffff, ei: 0.6 }),
      cheek: rm(COL.yellow),
      band: rm(COL.pale),
      ant: rm(COL.navy),
      antBall: rm(COL.navy),
      happy: rm(0xffffff, { e: 0xffffff, ei: 0.8 }),
      beamGeo: (() => {
        const g = new THREE.ConeGeometry(1, 1, 40, 1, true);
        g.translate(0, -0.5, 0);
        return g;
      })(),
    }),
    [],
  );
  const group = useRef<THREE.Group>(null);
  const eye = useRef<THREE.Mesh>(null);
  const happy = useRef<THREE.Group>(null);
  const antBall = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const beam = useRef<THREE.Mesh>(null);

  useLayoutEffect(() => {
    group.current!.rotation.order = 'YXZ';
    store.robot = { group: group.current!, eye: eye.current!, happy: happy.current!, antBall: antBall.current!, beam: beam.current! };
    return () => {
      store.robot = undefined;
    };
  }, [store]);

  return (
    <>
      <group ref={group} scale={0.62}>
        <mesh geometry={Sph(1, 40, 28)} material={m.head} scale={[1, 1.08, 1]} castShadow />
        <mesh geometry={RB(1.25, 0.5, 0.5, 0.2)} material={m.visor} position={[0, 0.2, 0.72]} />
        <mesh ref={eye} geometry={RB(0.62, 0.13, 0.06, 0.05)} material={m.eye} position={[0, 0.2, 0.98]} />
        <mesh geometry={Cyl(0.2, 0.2, 0.08, 24)} material={m.cheek} rotation-x={Math.PI / 2} position={[0.42, -0.42, 0.82]} />
        <mesh geometry={Tor(0.97, 0.05, 10, 48)} material={m.band} rotation-x={Math.PI / 2} position-y={-0.25} />
        <mesh geometry={Cyl(0.045, 0.045, 0.6, 8)} material={m.ant} position-y={1.35} />
        <mesh ref={antBall} geometry={Sph(0.14)} material={m.antBall} position-y={1.7} />
        <group ref={happy} visible={false}>
          {[-0.24, 0.24].map((x) => (
            <mesh key={x} geometry={Tor(0.13, 0.04, 8, 20, Math.PI)} material={m.happy} position={[x, 0.16, 0.98]} />
          ))}
        </group>
        {/* invisible, larger hit area for clicks */}
        <mesh geometry={Sph(1.9, 12, 8)} position-y={0.3}>
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
      <mesh ref={beam} geometry={m.beamGeo} visible={false}>
        <meshBasicMaterial color={COL.blue} transparent opacity={0.09} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
