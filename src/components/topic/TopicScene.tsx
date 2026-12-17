'use client';

/* The topic page's 3D blueprint street. Loaded lazily by TopicExperience (next/dynamic) so the page text
   doesn't wait for three.js. */

import * as THREE from 'three';
import { memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { CANVAS_DPR, Prewarm } from '@/three/kit';
import { calloutsFor, workCallouts } from '@/content/helpers';
import type { Topic, WorkItem } from '@/content/schema';
import { TopicDirector } from './Director';
import { NOTES } from './models';
import { SparksMesh } from './Sparks';
import { Station } from './Station';
import { PAPER, type TopicStore } from './store';
import { Street } from './Street';
import { setTextFamily } from './text';

const hex = (c: string) => new THREE.Color(c).getHex();

export const TopicCanvas = memo(function TopicCanvas({ topic, work, store, family }: { topic: Topic; work: WorkItem[]; store: TopicStore; family: string }) {
  setTextFamily(family); // canvas text (callouts, rulers) uses the page's web font
  const accent = hex(topic.accent);
  const hi = hex(topic.hi);
  return (
    <Canvas
      flat
      frameloop="never"
      dpr={CANVAS_DPR}
      camera={{ fov: 32, near: 0.1, far: 500, position: [5, 4.2, 12] }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 50, 135]} />
      {topic.sections.map((s, i) => (
        <Station key={i} i={i} obj={s.obj} notes={(s.kind === 'work' ? workCallouts(work) : calloutsFor(s) ?? NOTES[s.obj]).slice(0, 3)} accent={accent} hi={hi} store={store} />
      ))}
      <Street n={topic.sections.length} hi={hi} store={store} />
      <SparksMesh store={store} />
      <TopicDirector store={store} />
      <Prewarm onReady={() => store.onSceneReady()} />
    </Canvas>
  );
});
