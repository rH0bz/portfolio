import * as THREE from 'three';

/** Instanced clay voxel particles (pooled, ring buffer). */
export class Bits {
  readonly mesh: THREE.InstancedMesh;
  private i = 0;
  private p: Float32Array;
  private v: Float32Array;
  private life: Float32Array;
  private maxL: Float32Array;
  private g: Float32Array;
  private size: Float32Array;
  private spin: Float32Array;
  private o = new THREE.Object3D();

  constructor(private max: number) {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55 }), max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.p = new Float32Array(max * 3);
    this.v = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxL = new Float32Array(max);
    this.g = new Float32Array(max);
    this.size = new Float32Array(max);
    this.spin = new Float32Array(max);
    const c = new THREE.Color(1, 1, 1);
    for (let k = 0; k < max; k++) {
      this.o.scale.setScalar(0);
      this.o.updateMatrix();
      this.mesh.setMatrixAt(k, this.o.matrix);
      this.mesh.setColorAt(k, c);
    }
  }

  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, color: THREE.Color, grav = 0, size = 0.2) {
    const k = this.i;
    this.i = (this.i + 1) % this.max;
    const j = k * 3;
    this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z;
    this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz;
    this.life[k] = this.maxL[k] = life;
    this.g[k] = grav;
    this.size[k] = size;
    this.spin[k] = (Math.random() - 0.5) * 8;
    this.mesh.setColorAt(k, color);
    this.mesh.instanceColor!.needsUpdate = true;
  }

  update(dt: number) {
    const o = this.o;
    for (let k = 0; k < this.max; k++) {
      if (this.life[k] <= 0) continue;
      const j = k * 3;
      this.life[k] -= dt;
      if (this.life[k] <= 0) {
        o.scale.setScalar(0);
        o.updateMatrix();
        this.mesh.setMatrixAt(k, o.matrix);
        continue;
      }
      this.v[j + 1] -= this.g[k] * dt;
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt;
      if (this.p[j + 1] < 0.1) { this.p[j + 1] = 0.1; this.v[j + 1] *= -0.35; this.v[j] *= 0.7; this.v[j + 2] *= 0.7; }
      const f = this.life[k] / this.maxL[k];
      const age = this.maxL[k] - this.life[k];
      o.position.set(this.p[j], this.p[j + 1], this.p[j + 2]);
      o.rotation.set(age * this.spin[k], age * this.spin[k] * 0.7, 0);
      o.scale.setScalar(this.size[k] * Math.min(1, age * 10) * Math.min(1, f * 3));
      o.updateMatrix();
      this.mesh.setMatrixAt(k, o.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
