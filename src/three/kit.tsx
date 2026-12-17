'use client';

/* Shared building blocks for both scenes.
   Every visible model part is a <Part>: it gets its material (clay on the city, blueprint fill
   on topic pages) and its blueprint edges from the surrounding <KitProvider>, so the clipping-plane
   "draw-in" works for every model without each model knowing about it. */

import * as THREE from 'three';
import { createContext, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Cyl, Sph } from '@/lib/geometry';
import { useReducedMotion } from '@/lib/motion';

export type V3 = [number, number, number];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnimTarget = THREE.Object3D & { material?: any };
export type Anim = (o: AnimTarget, t: number, dt: number) => void;
export interface Clock {
  time: number;
  dt: number;
}
export interface PartOpts {
  noWire?: boolean;
  wa?: number; // edge threshold angle
  glass?: boolean;
  rough?: number;
  animated?: boolean;
}
export interface Kit {
  material: (color: number, o: PartOpts) => THREE.Material;
  edges: (geo: THREE.BufferGeometry, wa?: number) => THREE.BufferGeometry;
  wireMats: THREE.Material[];
  shadows: boolean;
  clock: Clock;
}

const KitCtx = createContext<Kit | null>(null);
export const KitProvider = KitCtx.Provider;
export function useKit() {
  const k = useContext(KitCtx);
  if (!k) throw new Error('<Part> must be rendered inside a <KitProvider>');
  return k;
}

/** Runs `anim(object, time, dt)` every frame using the scene clock. These loops are all decorative
    (bobbing, spinning, blinking): with "reduce motion" on, each runs once at time 0 (its rest pose). */
export function useAnim(ref: RefObject<THREE.Object3D | null>, anim?: Anim | null) {
  const { clock } = useKit();
  const reduced = useReducedMotion();
  const posed = useRef(false);
  posed.current = false; // re-pose after a re-render (e.g. the setting changed)
  useFrame(() => {
    if (!anim || !ref.current) return;
    if (!reduced) return anim(ref.current as AnimTarget, clock.time, clock.dt);
    if (!posed.current) { anim(ref.current as AnimTarget, 0, 0); posed.current = true; }
  });
}

export interface PartProps extends PartOpts {
  geo: THREE.BufferGeometry;
  color: number;
  p?: V3;
  rot?: V3;
  quat?: THREE.Quaternion;
  anim?: Anim | null;
  children?: ReactNode;
}

export const Part = memo(function Part({ geo, color, p, rot, quat, anim, children, ...o }: PartProps) {
  const kit = useKit();
  const ref = useRef<THREE.Mesh>(null);
  // geometry/material are created once per part (props are static model data)
  const [g, mat, edges] = useMemo(
    () => [geo, kit.material(color, { ...o, animated: !!anim }), o.noWire ? null : kit.edges(geo, o.wa)] as const,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useAnim(ref, anim);
  return (
    <mesh
      ref={ref}
      geometry={g}
      material={mat}
      position={p}
      rotation={rot}
      quaternion={quat}
      castShadow={kit.shadows && !o.glass}
      receiveShadow={kit.shadows}
    >
      {edges && kit.wireMats.map((m, i) => <lineSegments key={i} geometry={edges} material={m} />)}
      {children}
    </mesh>
  );
});

export function AnimGroup({ anim, p, rot, children }: { anim?: Anim | null; p?: V3; rot?: V3; children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useAnim(ref, anim);
  return (
    <group ref={ref} position={p} rotation={rot}>
      {children}
    </group>
  );
}

/** Ball-and-stick molecule built on an icosahedron (instanced nodes + sticks + blueprint edges). */
export function Molecule({ radius, p, anim }: { radius: number; p: V3; anim: Anim }) {
  const kit = useKit();
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const sticksRef = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(radius, 1);
    const pa = ico.attributes.position;
    const verts: THREE.Vector3[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < pa.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pa, i);
      const k = v.toArray().map((n) => n.toFixed(2)).join();
      if (!seen.has(k)) {
        seen.add(k);
        verts.push(v);
      }
    }
    const eg = new THREE.EdgesGeometry(ico, 1);
    return {
      verts,
      eg,
      ne: eg.attributes.position.count / 2,
      nodeGeo: Sph(0.2, 16, 10),
      stickGeo: Cyl(0.045, 0.045, 1, 6),
      nodeMat: kit.material(0x8fb3d4, {}),
      stickMat: kit.material(0xc3d6e8, {}),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const nodes = nodesRef.current!;
    const sticks = sticksRef.current!;
    d.verts.forEach((v, i) => {
      o.position.copy(v);
      o.updateMatrix();
      nodes.setMatrixAt(i, o.matrix);
    });
    const ep = d.eg.attributes.position;
    const Y = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < d.ne; i++) {
      const a = new THREE.Vector3().fromBufferAttribute(ep, i * 2);
      const b = new THREE.Vector3().fromBufferAttribute(ep, i * 2 + 1);
      const dir = b.clone().sub(a);
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(Y, dir.clone().normalize());
      o.scale.set(1, dir.length(), 1);
      o.updateMatrix();
      sticks.setMatrixAt(i, o.matrix);
    }
    nodes.instanceMatrix.needsUpdate = sticks.instanceMatrix.needsUpdate = true;
  }, [d]);
  return (
    <AnimGroup p={p} anim={anim}>
      <instancedMesh ref={nodesRef} args={[d.nodeGeo, d.nodeMat, d.verts.length]} castShadow />
      <instancedMesh ref={sticksRef} args={[d.stickGeo, d.stickMat, d.ne]} castShadow />
      {kit.wireMats.map((m, i) => (
        <lineSegments key={i} geometry={d.eg} material={m} />
      ))}
    </AnimGroup>
  );
}

/* ---------- startup performance ---------- */

/** Pixel density for <Canvas>: phones and tablets cap at 1.5× (fill rate is their bottleneck), desktops keep 2×. */
export const CANVAS_DPR: [number, number] = [1, typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2];

/** Put inside a <Canvas frameloop="never">: compiles every shader first — in the background where the browser
    supports parallel shader compiling — then starts the render loop. Without it the first frame compiles them
    all at once and freezes the page for a moment. Gives up waiting after 4 s so the scene always starts. */
export function Prewarm({ onReady }: { onReady?: () => void } = {}) {
  const { gl, scene, camera, setFrameloop } = useThree();
  useEffect(() => {
    let live = true;
    const start = () => { if (live) { onReady?.(); setFrameloop('always'); } };
    const timer = setTimeout(start, 4000);
    gl.compileAsync(scene, camera).then(start, start).finally(() => clearTimeout(timer));
    return () => { live = false; clearTimeout(timer); };
  }, [gl, scene, camera, setFrameloop]); // eslint-disable-line react-hooks/exhaustive-deps -- onReady: first value only
  return null;
}
