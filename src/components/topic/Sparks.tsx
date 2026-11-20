'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo } from 'react';
import { INK, type TopicStore } from './store';

/** White sparks that fly off the drawing line while a model draws itself in. */
export class Sparks {
  readonly mesh: THREE.InstancedMesh;
  private sp: { p: THREE.Vector3; v: THREE.Vector3; life: number; max: number; s: number }[];
  private i = 0;
  private o = new THREE.Object3D();

  constructor(private count = 500) {
    this.mesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
      count,
    );
    this.mesh.frustumCulled = false;
    this.sp = Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, s: 0.1 }));
    this.o.scale.setScalar(0);
    this.o.updateMatrix();
    for (let k = 0; k < count; k++) this.mesh.setMatrixAt(k, this.o.matrix);
  }

  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, s: number) {
    const q = this.sp[this.i];
    this.i = (this.i + 1) % this.count;
    q.p.set(x, y, z);
    q.v.set(vx, vy, vz);
    q.life = q.max = life;
    q.s = s;
  }

  update(dt: number, camera: THREE.Camera) {
    const o = this.o;
    this.sp.forEach((q, k) => {
      if (q.life <= 0) return;
      q.life -= dt;
      q.p.addScaledVector(q.v, dt);
      q.v.y -= dt * 0.6;
      o.position.copy(q.p);
      o.quaternion.copy(camera.quaternion);
      o.scale.setScalar(q.life > 0 ? q.s * Math.min(1, (q.life / q.max) * 2) : 0);
      o.updateMatrix();
      this.mesh.setMatrixAt(k, o.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export function SparksMesh({ store }: { store: TopicStore }) {
  const sparks = useMemo(() => new Sparks(), []);
  useLayoutEffect(() => {
    store.sparks = sparks;
    return () => {
      store.sparks = undefined;
    };
  }, [sparks, store]);
  return <primitive object={sparks.mesh} />;
}
