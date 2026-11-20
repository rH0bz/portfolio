'use client';

import * as THREE from 'three';
import { forwardRef, memo, useMemo } from 'react';
import { lineGeo } from '@/lib/geometry';
import { INK } from './store';

/* Shared blueprint line materials + tiny line primitives. */

let mats: { LINE: THREE.LineBasicMaterial; LINE_SOFT: THREE.LineBasicMaterial } | null = null;
export function lineMats() {
  if (!mats)
    mats = {
      LINE: new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 }),
      LINE_SOFT: new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.22 }),
    };
  return mats;
}

type P3 = [number, number, number];

/** Line segments from point pairs. */
export const Seg = memo(
  forwardRef<THREE.LineSegments, { pts: P3[]; mat?: THREE.Material; position?: P3 }>(function Seg({ pts, mat, position }, ref) {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const g = useMemo(() => lineGeo(pts), []);
    return <lineSegments ref={ref} geometry={g} material={mat ?? lineMats().LINE} position={position} />;
  }),
);

/** Edges of a solid, drawn as blueprint lines. */
export const Edges = memo(
  forwardRef<THREE.LineSegments, { geo: THREE.BufferGeometry; position: P3; mat?: THREE.Material }>(function Edges({ geo, position, mat }, ref) {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const g = useMemo(() => new THREE.EdgesGeometry(geo, 1), []);
    return <lineSegments ref={ref} geometry={g} material={mat ?? lineMats().LINE_SOFT} position={position} />;
  }),
);

/** Closed loop through the given points. */
export const Loop = memo(function Loop({ pts, mat }: { pts: THREE.Vector3[]; mat?: THREE.Material }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), []);
  return <lineLoop geometry={g} material={mat ?? lineMats().LINE} />;
});
