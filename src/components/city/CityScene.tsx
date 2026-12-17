'use client';

import * as THREE from 'three';
import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Bits } from '@/three/bits';
import { CANVAS_DPR, Prewarm } from '@/three/kit';
import { Building } from './Building';
import { CityDirector } from './Director';
import { COL, PROJECTS } from './models';
import { Pipes } from './Pipes';
import { Robot } from './Robot';
import { Satellites } from './Satellites';
import { veilProgress, type CityStore } from './store';

function RoomEnv({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity;
    pm.dispose();
    return () => {
      scene.environment = null;
      rt.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
}

function Ground({ store }: { store: CityStore }) {
  const ground = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const grid = useRef<THREE.GridHelper>(null);
  const gridW = useRef<THREE.GridHelper>(null);
  useLayoutEffect(() => {
    const setup = (g: THREE.GridHelper, opacity: number) => {
      const m = g.material as THREE.Material;
      m.transparent = true;
      m.opacity = opacity;
      m.depthWrite = false;
      g.userData.noBp = true;
    };
    setup(grid.current!, 0.14);
    setup(gridW.current!, 0); // white blueprint grid, faded in by the page transition
    ground.current!.userData.noBp = true;
    store.ground = ground.current!;
    store.grid = grid.current!;
    store.gridW = gridW.current!;
  }, [store]);
  return (
    <>
      <mesh ref={ground} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={COL.bg} roughness={1} />
      </mesh>
      <gridHelper ref={grid} args={[80, 80, COL.blue, COL.blue]} position-y={0.01} />
      <gridHelper ref={gridW} args={[400, 400, 0xffffff, 0xffffff]} position-y={0.015} />
    </>
  );
}

function BitsMesh({ store }: { store: CityStore }) {
  const bits = useMemo(() => new Bits(1400), []);
  useLayoutEffect(() => {
    store.bits = bits;
    return () => {
      store.bits = undefined;
      bits.dispose();
    };
  }, [bits, store]);
  return <primitive object={bits.mesh} />;
}

function CityWorld({ store }: { store: CityStore }) {
  return (
    <>
      <color attach="background" args={[COL.bg]} />
      <fog attach="fog" args={[COL.bg, 70, 170]} />
      <RoomEnv intensity={0.45} />
      <hemisphereLight args={[0xffffff, 0xc4d3e2, 1.15]} />
      <directionalLight
        position={[18, 42, 26]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <Ground store={store} />
      {PROJECTS.map((p, i) => (
        <Building key={p.id} i={i} p={p} store={store} />
      ))}
      <Satellites store={store} />
      <Pipes store={store} />
      <Robot store={store} />
      <BitsMesh store={store} />
      <CityDirector store={store} />
    </>
  );
}

/** Memoised so React UI updates never re-render (and reconfigure) the WebGL canvas. */
export const CityCanvas = memo(function CityCanvas({ store }: { store: CityStore }) {
  return (
    <Canvas
      shadows="soft"
      frameloop="never"
      dpr={CANVAS_DPR}
      camera={{ fov: 32, near: 0.1, far: 500, position: [70, 60, 70] }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene }) => {
        store.gl = gl;
        store.scene = scene;
        gl.localClippingEnabled = true;
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <CityWorld store={store} />
      <Prewarm onReady={() => veilProgress(store, 0.85)} /* shaders compiled */ />
    </Canvas>
  );
});
