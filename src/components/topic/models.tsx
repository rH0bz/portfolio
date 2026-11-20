'use client';

/* The 26 blueprint models used on topic pages. Each is JSX built from <Part>s; the surrounding
   <Station> decides how a colour is drawn (accent → highlight fill, yellow → white tint, rest → line art). */

import * as THREE from 'three';
import { memo, type ComponentType } from 'react';
import { AnimGroup, Molecule, Part, type Anim } from '@/three/kit';
import { Cone, Cyl, RB, Sph, Tor, arcGeo, gearGeo, shapeGeo } from '@/lib/geometry';
import { clamp, lerp, smoother } from '@/lib/math';
import type { ModelKey } from '@/content/topics';

export const W = 0xf7f9fc, P = 0xdde8f2, M = 0xb6c8da, NV = 0x1f3347, Y = 0xffc83d, BLUE = 0x2f6bff;
const HP = Math.PI / 2;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const bob = (y0: number, amp = 0.3, sp = 1.2): Anim => (m, t) => (m.position.y = y0 + Math.sin(t * sp) * amp);
type ModelProps = { A: number };

const Browser = ({ A }: ModelProps) => (
  <>
    <Part geo={RB(4, 0.4, 2.4)} color={W} p={[0, 0.6, 0]} />
    <Part geo={RB(0.6, 1, 0.6)} color={M} p={[0, 1.3, 0]} />
    <Part geo={RB(8, 5.2, 0.5, 0.3)} color={W} p={[0, 4.4, 0]} />
    <Part geo={RB(8, 0.7, 0.52, 0.3)} color={A} p={[0, 6.65, 0]} />
    {[-3.4, -3, -2.6].map((x) => <Part key={x} geo={Sph(0.12)} color={W} p={[x, 6.65, 0.3]} noWire />)}
    <Part geo={RB(3.4, 1.8, 0.1)} color={P} p={[-1.9, 5.2, 0.3]} noWire />
    {[5.6, 5.1, 4.6].map((y, i) => <Part key={y} geo={RB(2.8 - i * 0.6, 0.24, 0.08)} color={M} p={[2.2 - i * 0.3, y, 0.3]} noWire />)}
    <Part geo={RB(1.5, 0.45, 0.1)} color={A} p={[1.65, 3.9, 0.32]} noWire anim={(m, t) => m.scale.setScalar(1 + Math.sin(t * 3) * 0.06)} />
    {[-2.6, 0, 2.6].map((x, i) => <Part key={x} geo={RB(2.2, 1.4, 0.1)} color={i === 1 ? Y : P} p={[x, 2.65, 0.3]} noWire />)}
  </>
);

const Blocks = ({ A }: ModelProps) => {
  const cols = [A, Y, W, P, A, Y];
  const pos: [number, number][] = [[-1.9, 0], [0, 0], [1.9, 0], [-0.95, 1], [0.95, 1], [0, 2]];
  return (
    <>
      {pos.map(([x, l], i) => {
        const y = 1.15 + l * 1.5;
        return (
          <group key={i}>
            <Part geo={RB(1.8, 1.5, 1.8, 0.15)} color={cols[i]} p={[x, y, 0]} />
            {[-0.45, 0.45].flatMap((sx) => [-0.45, 0.45].map((sz) => (
              <Part key={`${sx}${sz}`} geo={Cyl(0.28, 0.28, 0.25, 20)} color={cols[i]} p={[x + sx, y + 0.86, sz]} noWire />
            )))}
          </group>
        );
      })}
      <Part geo={RB(1.8, 1.5, 1.8, 0.15)} color={A} p={[2.4, 6.4, 0]} anim={(m, t) => { m.position.y = 6.4 + Math.sin(t * 1.5) * 0.5; m.rotation.y = Math.sin(t * 0.8) * 0.4; }} />
    </>
  );
};

const Seo = ({ A }: ModelProps) => (
  <>
    {[1.4, 2.4, 3.6, 5].map((h, i) => (
      <Part key={i} geo={RB(1.1, h, 1.1, 0.12)} color={i === 3 ? A : i % 2 ? Y : P} p={[0.9 + i * 1.4, 0.4 + h / 2, -0.6]} anim={(m, t) => (m.scale.y = 1 + Math.sin(t * 1.4 + i) * 0.05)} />
    ))}
    <Part geo={Tor(1.5, 0.32, 16, 48)} color={NV} p={[-2.2, 4.4, 0.6]} wa={40} />
    <Part geo={Cyl(1.45, 1.45, 0.08, 40)} color={0xcfe3ff} p={[-2.2, 4.4, 0.6]} rot={[HP, 0, 0]} glass noWire />
    <Part geo={RB(0.55, 2.6, 0.55, 0.2)} color={NV} p={[-4.2, 2.4, 0.6]} rot={[0, 0, -0.785]} />
  </>
);

const SHIELD_PTS: [number, number][] = [[0, 2.6], [1.3, 2.25], [2.4, 2.3], [2.3, 0.4], [1.4, -1.4], [0, -2.5], [-1.4, -1.4], [-2.3, 0.4], [-2.4, 2.3], [-1.3, 2.25]];
const Shield = ({ A }: ModelProps) => (
  <>
    <Part geo={Cyl(2.2, 2.6, 0.6, 48)} color={W} p={[0, 0.7, 0]} wa={40} />
    <AnimGroup p={[0, 4.4, 0]} anim={(m, t) => { m.rotation.y = Math.sin(t * 0.8) * 0.4; m.position.y = 4.4 + Math.sin(t * 1.2) * 0.25; }}>
      <Part geo={shapeGeo(SHIELD_PTS, 0.7, 0.18)} color={A} p={[0, 0, 0]} wa={30} />
      <Part geo={RB(1.6, 1.3, 0.5, 0.15)} color={Y} p={[0, -0.35, 0.62]} />
      <Part geo={Tor(0.5, 0.14, 10, 24, Math.PI)} color={NV} p={[0, 0.3, 0.62]} wa={40} />
    </AnimGroup>
  </>
);

const Rocket = ({ A }: ModelProps) => (
  <>
    <Part geo={Cyl(2.6, 3, 0.6, 48)} color={W} p={[0, 0.7, 0]} wa={40} />
    <AnimGroup p={[0, 1.4, 0]} anim={(m, t) => { m.position.y = 1.5 + Math.sin(t * 1.3) * 0.4; m.rotation.y = t * 0.3; }}>
      <Part geo={Cyl(1, 1.1, 4, 32)} color={W} p={[0, 3, 0]} wa={40} />
      <Part geo={Cone(1, 1.8, 32)} color={A} p={[0, 5.9, 0]} wa={40} />
      <Part geo={Tor(0.5, 0.12, 10, 32)} color={NV} p={[0, 3.8, 1.02]} noWire />
      <Part geo={Cyl(0.45, 0.45, 0.1, 32)} color={0xcfe3ff} p={[0, 3.8, 1.02]} rot={[HP, 0, 0]} noWire />
      {[0, 1, 2].map((i) => {
        const a = i * 2.094;
        return <Part key={i} geo={RB(0.2, 1.6, 1.2, 0.08)} color={A} p={[Math.sin(a) * 1.05, 1.6, Math.cos(a) * 1.05]} rot={[0, a, 0]} />;
      })}
      <Part geo={Cone(0.7, 1.6, 24)} color={Y} p={[0, 0.35, 0]} rot={[Math.PI, 0, 0]} noWire anim={(m, t) => m.scale.set(1, 1 + Math.sin(t * 20) * 0.18, 1)} />
    </AnimGroup>
  </>
);

const PUFFS: [number, number, number, number][] = [[0, 0, 0, 1.25], [1.2, -0.25, 0, 0.95], [-1.2, -0.3, 0, 0.9], [0.45, 0.55, 0.2, 0.95], [-0.5, 0.4, -0.2, 0.85]];
const Cloud = ({ A }: ModelProps) => (
  <>
    {[-1, 0, 1].map((i) => (
      <group key={i}>
        <Part geo={RB(2, 3.4, 2.6, 0.2)} color={W} p={[i * 2.6, 2.1, 0.3]} />
        <Part geo={RB(1.4, 2.4, 0.08, 0.05)} color={NV} p={[i * 2.6, 2.1, 1.62]} noWire />
        {range(3).map((j) => (
          <Part key={j} geo={RB(1, 0.13, 0.05, 0.03)} color={j === 1 ? Y : A} p={[i * 2.6, 1.4 + j * 0.8, 1.68]} noWire
            anim={(m, t) => (m.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 3 + i * 2 + j))} />
        ))}
      </group>
    ))}
    {PUFFS.map(([x, y, z, r], k) => <Part key={k} geo={Sph(r, 28, 20)} color={0xffffff} p={[x, 6.6 + y, z]} wa={25} anim={bob(6.6 + y)} />)}
  </>
);

const Gauge = ({ A }: ModelProps) => {
  const nd = RB(0.18, 2.6, 0.15, 0.06);
  nd.translate(0, 1.2, 0);
  const bands: [number, number, number][] = [[0x2fbf71, (Math.PI * 2) / 3, Math.PI], [Y, Math.PI / 3, (Math.PI * 2) / 3], [A, 0, Math.PI / 3]];
  return (
    <>
      <Part geo={RB(7.4, 0.6, 2.6, 0.2)} color={W} p={[0, 0.7, 0]} />
      <Part geo={arcGeo(3.5, 0, 0, Math.PI, 0.4)} color={W} p={[0, 1.2, -0.25]} wa={30} />
      {bands.map(([c, a0, a1], k) => <Part key={k} geo={arcGeo(3.2, 2.1, a0 + 0.03, a1 - 0.03, 0.3)} color={c} p={[0, 1.2, 0.1]} wa={30} />)}
      <Part geo={nd} color={NV} p={[0, 1.2, 0.4]} noWire anim={(m, t) => (m.rotation.z = -0.6 + Math.sin(t * 0.9) * 0.5)} />
      <Part geo={Sph(0.35)} color={NV} p={[0, 1.2, 0.45]} noWire />
    </>
  );
};

const Database = ({ A }: ModelProps) => (
  <>
    {range(3).map((i) => {
      const y = 1.2 + i * 1.45;
      return (
        <group key={i}>
          <Part geo={Cyl(2, 2, 1.2, 48)} color={W} p={[0, y, 0]} wa={40} />
          <Part geo={Tor(2.02, 0.08, 8, 64)} color={A} p={[0, y + 0.5, 0]} rot={[HP, 0, 0]} noWire />
          <Part geo={Sph(0.14)} color={i === 1 ? Y : A} p={[0, y, 2.02]} noWire anim={(m, t) => (m.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 4 + i))} />
        </group>
      );
    })}
    <Part geo={Cyl(1.6, 1.6, 0.12, 40)} color={P} p={[0, 5.2, 0]} noWire />
    <Part geo={RB(1.3, 0.3, 1.3, 0.1)} color={A} p={[3, 5.8, 0]}
      anim={(m, t) => { m.position.set(Math.cos(t * 1.1) * 3.3, 5.6 + Math.sin(t * 2.2) * 0.3, Math.sin(t * 1.1) * 3.3); m.rotation.y = -t * 1.1; }} />
  </>
);

const Gears = ({ A }: ModelProps) => (
  <>
    <Part geo={RB(8, 5.6, 0.4, 0.25)} color={W} p={[0, 3.4, -0.7]} />
    <Part geo={gearGeo(1.7, 1.4, 12, 0.45)} color={A} p={[-1.5, 3.4, 0]} wa={30} anim={(m, _t, dt) => (m.rotation.z += dt * 0.6)} />
    <Part geo={gearGeo(1.15, 0.9, 8, 0.45)} color={Y} p={[1.35, 4.75, 0]} wa={30} anim={(m, _t, dt) => (m.rotation.z -= ((dt * 0.6 * 12) / 8))} />
    <Part geo={gearGeo(1.25, 1, 10, 0.45)} color={M} p={[1.45, 1.95, 0]} wa={30} anim={(m, _t, dt) => (m.rotation.z -= ((dt * 0.6 * 12) / 10))} />
  </>
);

const Board = ({ A }: ModelProps) => {
  const bars: [number, number, number][] = [[0.4, 1.2, Y], [1.1, 1.9, A], [1.8, 0.9, BLUE], [2.5, 1.5, Y]];
  return (
    <>
      <Part geo={RB(8, 0.5, 4.6, 0.15)} color={W} p={[0, 0.65, 0]} />
      <group position={[0, 3.5, -0.8]} rotation={[-0.22, 0, 0]}>
        <Part geo={RB(7, 4.4, 0.4, 0.2)} color={W} p={[0, 0, 0]} />
        <Part geo={Tor(0.95, 0.28, 14, 48, Math.PI * 1.5)} color={NV} p={[-2, 0.3, 0.3]} wa={40} />
        <Part geo={Tor(0.95, 0.28, 14, 24, Math.PI * 0.5)} color={A} p={[-2, 0.3, 0.3]} rot={[0, 0, Math.PI * 1.5]} noWire />
        {bars.map(([x, h, c], i) => (
          <Part key={i} geo={RB(0.45, h, 0.16, 0.06)} color={c} p={[x, -1.3 + h / 2, 0.28]} noWire anim={(m, t) => (m.scale.y = 1 + Math.sin(t * 1.5 + i) * 0.12)} />
        ))}
        <Part geo={RB(3, 0.22, 0.08, 0.05)} color={M} p={[1.2, 1.55, 0.25]} noWire />
      </group>
      <Part geo={Cyl(1.2, 1.2, 0.3, 48, false, 0, Math.PI * 1.45)} color={P} p={[-2.4, 1.05, 1.2]} wa={40} />
      <Part geo={Cyl(1.2, 1.2, 0.55, 32, false, Math.PI * 1.45, Math.PI * 0.55)} color={A} p={[-2.4, 1.17, 1.2]} wa={40} />
    </>
  );
};

const Integrations = ({ A }: ModelProps) => {
  const cols = [Y, 0x2fbf71, BLUE, 0xff7a45, 0x9b7bff];
  const up = new THREE.Vector3(0, 1, 0);
  return (
    <>
      <Part geo={Cyl(2.4, 2.8, 0.6, 48)} color={W} p={[0, 0.7, 0]} wa={40} />
      <Part geo={Cyl(0.3, 0.3, 2.6, 16)} color={M} p={[0, 2.2, 0]} wa={40} />
      <Part geo={Sph(1.25, 32, 24)} color={A} p={[0, 4.4, 0]} wa={25} />
      <AnimGroup p={[0, 4.4, 0]} anim={(m, _t, dt) => (m.rotation.y += dt * 0.35)}>
        {cols.map((c, i) => {
          const a = (i / cols.length) * Math.PI * 2;
          const x = Math.cos(a) * 3.4;
          const z = Math.sin(a) * 3.4;
          const yy = Math.sin(i * 2) * 0.5;
          const d = new THREE.Vector3(x, yy, z);
          const len = d.length() - 1.3;
          return (
            <group key={i}>
              <Part geo={RB(1.3, 1.3, 1.3, 0.3)} color={W} p={[x, yy, z]} />
              <Part geo={Sph(0.32)} color={c} p={[x, yy + 0.7, z]} noWire />
              <Part geo={Cyl(0.07, 0.07, len, 8)} color={M} p={[d.x / 2, d.y / 2, d.z / 2]} noWire quat={new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize())} />
            </group>
          );
        })}
      </AnimGroup>
    </>
  );
};

const Kanban = ({ A }: ModelProps) => {
  const cols: [number, number][] = [[M, -2.75], [Y, 0], [A, 2.75]];
  return (
    <>
      <Part geo={RB(8.6, 5.8, 0.4, 0.25)} color={W} p={[0, 3.5, -0.6]} />
      {cols.map(([c, x], col) => (
        <group key={col}>
          <Part geo={RB(2.4, 0.4, 0.1, 0.08)} color={c} p={[x, 5.8, -0.35]} noWire />
          {range(3 - col).map((j) => <Part key={j} geo={RB(2.3, 0.85, 0.14, 0.1)} color={j % 2 ? P : W} p={[x, 4.9 - j * 1.05, -0.3]} />)}
        </group>
      ))}
      <Part geo={RB(2.3, 0.85, 0.16, 0.1)} color={A} p={[0, 2.2, 0.2]}
        anim={(m, t) => { const k = (t * 0.25) % 1; m.position.x = -2.75 + smoother(clamp(k * 1.6)) * 5.5; m.position.y = 2.2 + Math.sin(clamp(k * 1.6) * Math.PI) * 0.6; }} />
    </>
  );
};

const Envelope = ({ A }: ModelProps) => (
  <>
    <Part geo={RB(6, 0.5, 3, 0.15)} color={W} p={[0, 0.65, 0]} />
    <Part geo={RB(4, 2.9, 0.08, 0.05)} color={P} p={[0, 3.4, -0.05]} noWire anim={(m, t) => (m.position.y = 3.4 + (Math.sin(t * 1.2) * 0.5 + 0.5) * 1.4)} />
    <Part geo={RB(4.6, 3, 0.4, 0.15)} color={W} p={[0, 2.5, 0.2]} />
    <Part geo={shapeGeo([[-2.3, 0], [2.3, 0], [0, -1.7]], 0.12, 0.05)} color={A} p={[0, 3.4, 0.48]} wa={30} />
    <AnimGroup p={[0, 5.5, 0]} anim={(m, _t, dt) => (m.rotation.y += dt * 0.5)}>
      {[0, 1, 2].map((i) => (
        <Part key={i} geo={RB(1, 0.7, 0.1, 0.06)} color={i === 1 ? Y : A} p={[Math.cos(i * 2.1) * 3.2, Math.sin(i * 1.7) * 0.6, Math.sin(i * 2.1) * 3.2]} rot={[0, -i * 2.1, 0]} />
      ))}
    </AnimGroup>
  </>
);

const Funnel = ({ A }: ModelProps) => {
  const cols = [A, Y, P, BLUE];
  return (
    <>
      <Part geo={RB(6, 0.5, 4, 0.15)} color={W} p={[0, 0.65, 0]} />
      <Part geo={Cyl(3, 0.8, 3, 48, true)} color={W} p={[0, 4.6, 0]} wa={60} />
      <Part geo={Tor(3, 0.18, 10, 64)} color={A} p={[0, 6.1, 0]} rot={[HP, 0, 0]} noWire />
      <Part geo={Cyl(0.8, 0.8, 1.4, 32, true)} color={W} p={[0, 2.4, 0]} wa={60} />
      <Part geo={RB(1.2, 1, 1.2, 0.3)} color={A} p={[0, 1.4, 1.6]} anim={(m, t) => (m.rotation.y = t)} />
      {range(9).map((i) => (
        <Part key={i} geo={Sph(0.28)} color={cols[i % 4]} p={[0, 8, 0]} noWire
          anim={(m, t) => {
            const ph = (t * 0.35 + i / 9) % 1;
            const y = 8.6 - ph * 7;
            const r = lerp(2.4, 0, clamp((8.6 - y) / 4.4));
            const a = i * 0.8 + ph * 6;
            m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
            m.visible = y > 1.5;
          }} />
      ))}
    </>
  );
};

const Contacts = ({ A }: ModelProps) => {
  const cards: [number, number, number][] = [[-0.32, -1.3, Y], [0, 0, A], [0.32, 1.3, BLUE]];
  return (
    <>
      <Part geo={RB(6.4, 0.5, 3.4, 0.15)} color={W} p={[0, 0.65, 0]} />
      <AnimGroup p={[0, 3.4, 0]}
        anim={(m, t) => { m.children.forEach((c, i) => (c.rotation.z = (i - 1) * (0.32 + Math.sin(t * 1.2) * 0.06))); m.position.y = 3.4 + Math.sin(t) * 0.15; }}>
        {cards.map(([rz, x, c], i) => (
          <group key={i} position={[x, 0, i * 0.25]} rotation={[0, 0, rz]}>
            <Part geo={RB(3.4, 2.2, 0.15, 0.15)} color={W} p={[0, 0, 0]} />
            <Part geo={Sph(0.45)} color={c} p={[-1, 0.3, 0.12]} noWire />
            <Part geo={RB(1.4, 0.22, 0.05, 0.05)} color={NV} p={[0.65, 0.5, 0.1]} noWire />
            <Part geo={RB(1.1, 0.18, 0.05, 0.05)} color={M} p={[0.5, 0.05, 0.1]} noWire />
            <Part geo={RB(2.6, 0.16, 0.05, 0.05)} color={P} p={[0, -0.6, 0.1]} noWire />
          </group>
        ))}
      </AnimGroup>
    </>
  );
};

const Bars = ({ A }: ModelProps) => {
  const hs = [1.2, 2, 1.7, 3, 4.2];
  const pts = hs.map((h, i) => new THREE.Vector3(-3 + i * 1.5, 1.4 + h, 0.6));
  return (
    <>
      <Part geo={RB(8, 0.5, 3.4, 0.15)} color={W} p={[0, 0.65, 0]} />
      {hs.map((h, i) => (
        <Part key={i} geo={RB(1, h, 1, 0.12)} color={i === 4 ? A : i % 2 ? Y : P} p={[-3 + i * 1.5, 0.9 + h / 2, -0.3]} anim={(m, t) => (m.scale.y = 1 + Math.sin(t * 1.3 + i) * 0.05)} />
      ))}
      <Part geo={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.08, 8)} color={NV} p={[0, 0, 0]} noWire />
      {pts.map((p, i) => <Part key={i} geo={Sph(0.22)} color={i === 4 ? A : NV} p={[p.x, p.y, p.z]} noWire />)}
      <Part geo={shapeGeo([[0, 0.6], [0.55, 0], [0.2, 0], [0.2, -0.6], [-0.2, -0.6], [-0.2, 0], [-0.55, 0]], 0.3, 0.05)} color={A} p={[3.2, 7.2, 0.6]} rot={[0, 0, -0.6]} wa={30} anim={bob(7.2, 0.25, 2)} />
    </>
  );
};

const Storefront = ({ A }: ModelProps) => (
  <>
    <Part geo={RB(5.2, 3.2, 3.6, 0.25)} color={W} p={[-0.8, 2.1, -0.4]} />
    <Part geo={RB(5.6, 0.35, 4, 0.12)} color={P} p={[-0.8, 3.85, -0.4]} />
    {range(8).map((i) => <Part key={i} geo={RB(0.65, 0.14, 1.4, 0.05)} color={i % 2 ? 0xffffff : A} p={[-3.07 + i * 0.65, 3.2, 1.95]} rot={[0.35, 0, 0]} noWire={i % 2 === 1} />)}
    <Part geo={RB(1, 1.9, 0.08, 0.05)} color={NV} p={[-2.3, 1.45, 1.42]} noWire />
    <Part geo={RB(2.2, 1.2, 0.08, 0.05)} color={0xcfe0f2} p={[0.4, 1.9, 1.42]} noWire />
    <Part geo={RB(1.4, 1.7, 0.9, 0.14)} color={A} p={[2.9, 1.35, 1.3]} />
    <Part geo={Tor(0.38, 0.07, 10, 24, Math.PI)} color={NV} p={[2.9, 2.2, 1.3]} wa={40} />
    {range(4).map((k) => <Part key={k} geo={Cyl(0.4, 0.4, 0.14, 28)} color={Y} p={[3, 0.57 + k * 0.16, -1.3]} wa={40} />)}
  </>
);

const Phone = ({ A }: ModelProps) => (
  <>
    <Part geo={Cyl(2.2, 2.6, 0.5, 48)} color={W} p={[0, 0.65, 0]} wa={40} />
    <AnimGroup p={[0, 4, 0]} anim={(m, t) => { m.rotation.y = -0.35 + Math.sin(t * 0.7) * 0.25; m.position.y = 4 + Math.sin(t * 1.1) * 0.2; }}>
      <Part geo={RB(2.9, 5.6, 0.4, 0.45)} color={NV} p={[0, 0, 0]} />
      <Part geo={RB(2.55, 5, 0.06, 0.3)} color={W} p={[0, 0, 0.22]} noWire />
      <Part geo={RB(2.1, 1.9, 0.06, 0.2)} color={A} p={[0, 0.9, 0.27]} noWire />
      <Part geo={Sph(0.45)} color={Y} p={[0.2, 1, 0.4]} noWire />
      <Part geo={RB(1.6, 0.2, 0.05, 0.05)} color={NV} p={[-0.2, -0.45, 0.27]} noWire />
      <Part geo={RB(1, 0.16, 0.05, 0.05)} color={M} p={[-0.5, -0.85, 0.27]} noWire />
      <Part geo={RB(1.9, 0.5, 0.07, 0.2)} color={Y} p={[0, -1.8, 0.28]} noWire />
    </AnimGroup>
  </>
);

const Cart = ({ A }: ModelProps) => {
  const y0 = 2.1;
  const wheels: [number, number][] = [[-1.3, 1.1], [1.3, 1.1], [-1.3, -1.1], [1.3, -1.1]];
  const boxes: [number, number, number][] = [[-0.9, Y, 0.9], [0.2, W, 1.2], [1, BLUE, 0.8]];
  return (
    <>
      <Part geo={RB(6, 0.5, 4, 0.15)} color={W} p={[0, 0.65, 0]} />
      <Part geo={RB(3.6, 0.15, 2.2, 0.06)} color={A} p={[0, y0 - 0.75, 0]} />
      <Part geo={RB(3.6, 1.5, 0.14, 0.06)} color={A} p={[0, y0, 1.05]} />
      <Part geo={RB(3.6, 1.5, 0.14, 0.06)} color={A} p={[0, y0, -1.05]} />
      <Part geo={RB(0.14, 1.5, 2.2, 0.06)} color={A} p={[1.75, y0, 0]} />
      <Part geo={RB(0.14, 1.5, 2.2, 0.06)} color={A} p={[-1.75, y0, 0]} />
      <Part geo={RB(0.16, 1.8, 0.16, 0.06)} color={NV} p={[-2.3, y0 + 1.1, 0]} rot={[0, 0, 0.45]} />
      <Part geo={RB(0.16, 0.16, 1.2, 0.06)} color={NV} p={[-2.7, y0 + 1.9, 0]} />
      {wheels.map(([x, z]) => <Part key={`${x}${z}`} geo={Cyl(0.33, 0.33, 0.2, 24)} color={NV} p={[x, 1.05, z]} rot={[HP, 0, 0]} wa={40} />)}
      {boxes.map(([x, c, s]) => <Part key={x} geo={RB(s, s, s, 0.12)} color={c} p={[x, y0 - 0.2 + s / 2, 0]} anim={(m, t) => (m.rotation.y = Math.sin(t + x) * 0.3)} />)}
    </>
  );
};

const Coins = ({ A }: ModelProps) => {
  const stacks: [number, number][] = [[-2, 5], [-0.8, 3], [0.6, 7], [2, 4]];
  return (
    <>
      <Part geo={RB(6.4, 0.5, 4, 0.15)} color={W} p={[0, 0.65, 0]} />
      {stacks.flatMap(([x, n], s) => range(n).map((k) => <Part key={`${s}-${k}`} geo={Cyl(0.55, 0.55, 0.18, 32)} color={Y} p={[x, 1.0 + k * 0.2, s % 2 ? 0.6 : -0.5]} wa={50} />))}
      <Part geo={RB(3.6, 0.14, 2.3, 0.18)} color={A} p={[0, 5, 0]} anim={(m, t) => { m.rotation.set(0.6 + Math.sin(t) * 0.15, t * 0.5, 0.2); m.position.y = 5 + Math.sin(t * 1.3) * 0.3; }} />
    </>
  );
};

const Packages = ({ A }: ModelProps) => {
  const BX = 0xe0c08f;
  const TP = 0xc49a5c;
  const boxes: [number, number, number][] = [[-2.4, 1.3, 0], [-0.3, 1.3, 0], [-1.35, 3.3, 0]];
  const wheels: [number, number][] = [[1.7, 1], [3.9, 1], [1.7, -1], [3.9, -1]];
  return (
    <>
      {boxes.map(([x, y, z]) => (
        <group key={`${x}${y}`}>
          <Part geo={RB(2, 2, 2, 0.12)} color={BX} p={[x, y, z]} />
          <Part geo={RB(0.4, 2.02, 2.02, 0.02)} color={TP} p={[x, y, z]} noWire />
        </group>
      ))}
      <Part geo={RB(2.6, 2, 2, 0.2)} color={W} p={[2.4, 1.6, 0]} />
      <Part geo={RB(1.3, 1.5, 2, 0.2)} color={A} p={[4.25, 1.35, 0]} />
      <Part geo={RB(0.9, 0.6, 1.95, 0.1)} color={0xcfe0f2} p={[4.4, 1.7, 0]} noWire />
      {wheels.map(([x, z]) => <Part key={`${x}${z}`} geo={Cyl(0.42, 0.42, 0.25, 24)} color={NV} p={[x, 0.82, z]} rot={[HP, 0, 0]} wa={40} />)}
    </>
  );
};

const MoleculeModel = ({ A }: ModelProps) => (
  <>
    <Part geo={Cyl(3.2, 3.5, 0.7, 64)} color={W} p={[0, 0.75, 0]} wa={40} />
    <Part geo={Tor(2.4, 0.3, 16, 64)} color={A} p={[0, 1.25, 0]} rot={[HP, 0, 0]} wa={40} />
    <Molecule radius={2.2} p={[0, 4.8, 0]} anim={(m, t, dt) => { m.rotation.y += dt * 0.3; m.rotation.x = Math.sin(t * 0.3) * 0.2; }} />
  </>
);

const Cubes = ({ A }: ModelProps) => {
  const cells: { x: number; y: number; z: number }[] = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cells.push({ x, y, z });
  const cube = ({ x, y, z }: { x: number; y: number; z: number }) => (
    <Part key={`${x}${y}${z}`} geo={RB(0.92, 0.92, 0.92, 0.14)} color={(x + y + z) % 2 === 0 ? A : x * y * z ? Y : W} p={[x, y, z]}
      noWire={!(Math.abs(x) + Math.abs(z) === 2 || y === 0)} />
  );
  return (
    <>
      <Part geo={Cyl(2.6, 3, 0.6, 48)} color={W} p={[0, 0.7, 0]} wa={40} />
      <AnimGroup p={[0, 4.2, 0]} anim={(m, t, dt) => { m.rotation.y += dt * 0.4; m.rotation.x = Math.sin(t * 0.5) * 0.3; }}>
        {cells.filter((c) => c.y !== 1).map(cube)}
        {/* the top layer twists a quarter turn, like a puzzle cube */}
        <AnimGroup anim={(m, t) => (m.rotation.y = smoother(clamp(((t * 0.4) % 1) * 2)) * HP)}>
          {cells.filter((c) => c.y === 1).map(cube)}
        </AnimGroup>
      </AnimGroup>
    </>
  );
};

const Bounce = ({ A }: ModelProps) => {
  const balls: [number, number][] = [[-2.3, A], [0, Y], [2.3, BLUE]];
  return (
    <>
      <Part geo={RB(7.4, 0.6, 3.4, 0.25)} color={W} p={[0, 0.7, 0]} />
      {balls.map(([x, c], i) => (
        <Part key={x} geo={Sph(0.8, 32, 20)} color={c} p={[x, 2, 0]} wa={30}
          anim={(m, t) => { const ph = Math.abs(Math.sin(t * 2.2 + i * 1.1)); m.position.y = 1.8 + ph * 3.6; const sq = ph < 0.12 ? 1 - (0.12 - ph) * 2.5 : 1; m.scale.set(2 - sq, sq, 2 - sq); }} />
      ))}
    </>
  );
};

const Cursor = ({ A }: ModelProps) => (
  <>
    <Phone A={A} />
    <Part geo={shapeGeo([[0, 0], [0, -1.9], [0.48, -1.45], [0.85, -2.3], [1.15, -2.15], [0.8, -1.32], [1.4, -1.3]], 0.3, 0.06)} color={NV} p={[1.6, 4.6, 1.2]} wa={30}
      anim={(m, t) => { const k = (Math.sin(t * 2) + 1) / 2; m.position.set(1.4 + k * 0.3, 4.2 + k * 0.4, 1.2); }} />
    <Part geo={Tor(0.5, 0.06, 8, 32)} color={A} p={[0.9, 3.6, 0.9]} noWire
      anim={(m, t) => { const k = (t * 0.6) % 1; m.scale.setScalar(0.4 + k * 1.4); m.material.opacity = 1 - k; m.material.transparent = true; }} />
  </>
);

const Machine = ({ A }: ModelProps) => {
  const nd = RB(0.14, 1.15, 0.08, 0.04);
  nd.translate(0, 0.5, 0);
  return (
    <>
      <Part geo={RB(5, 4.4, 5, 0.35)} color={W} p={[0, 2.6, 0]} />
      <Part geo={Cyl(1.35, 1.35, 0.16, 48)} color={P} p={[0, 2.6, 2.55]} rot={[HP, 0, 0]} />
      <Part geo={nd} color={NV} p={[0, 2.6, 2.7]} noWire anim={(m, t) => (m.rotation.z = Math.sin(t * 1.3) * 0.9)} />
      <Part geo={Sph(0.2)} color={Y} p={[0, 2.6, 2.75]} noWire />
      <Part geo={Cyl(0.95, 0.95, 0.45, 40)} color={NV} p={[0, 5, 0]} />
      <Part geo={Sph(0.65, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)} color={0xf3f6fa} p={[0, 5.22, 0]} />
      <Part geo={gearGeo(1.25, 1, 10, 0.4)} color={A} p={[2.62, 3, -0.6]} rot={[0, HP, 0]} wa={30} anim={(m, _t, dt) => (m.rotation.z += dt * 0.8)} />
      <Part geo={RB(3.6, 0.35, 1.8, 0.12)} color={M} p={[-4.2, 1, 1]} />
      {range(4).map((k) => <Part key={k} geo={Cyl(0.42, 0.42, 0.15, 28)} color={Y} p={[-3.8, 1.25 + k * 0.17, 1]} wa={40} />)}
    </>
  );
};

const RAW: Record<ModelKey, ComponentType<ModelProps>> = {
  browser: Browser, blocks: Blocks, seo: Seo, shield: Shield, rocket: Rocket, cloud: Cloud, gauge: Gauge, database: Database,
  gears: Gears, board: Board, integrations: Integrations, kanban: Kanban, envelope: Envelope, funnel: Funnel, contacts: Contacts,
  bars: Bars, storefront: Storefront, phone: Phone, cart: Cart, coins: Coins, packages: Packages, molecule: MoleculeModel,
  cubes: Cubes, bounce: Bounce, cursor: Cursor, machine: Machine,
};
export const MODELS = Object.fromEntries(Object.entries(RAW).map(([k, C]) => [k, memo(C)])) as unknown as Record<ModelKey, ComponentType<ModelProps>>;

/** Default infographic notes per model (sections with stats/features override them). */
export const NOTES: Record<ModelKey, string[]> = {
  browser: ['Header & navigation', 'Hero section', 'Content blocks'], blocks: ['Reusable section', 'Drag into place', 'Brand styles'],
  seo: ['Search visibility', 'Rankings grow', 'Structured data'], shield: ['SSL & firewall', 'Locked access', 'Daily scans'],
  rocket: ['Launch plan', 'Go live', 'Ongoing support'], cloud: ['Cloud servers', 'Auto-scaling', 'Monitoring'],
  gauge: ['Speed score', 'Caching', 'CDN delivery'], database: ['Daily backups', 'Off-site copies', 'Fast restore'],
  gears: ['Workflows', 'Automations', 'Triggers'], board: ['Live charts', 'KPIs', 'Reports'], integrations: ['API hub', 'Connected tools', 'Data sync'],
  kanban: ['To do', 'In progress', 'Done'], envelope: ['Email capture', 'Follow-ups', 'Newsletters'], funnel: ['Visitors in', 'Qualified', 'Leads out'],
  contacts: ['Contact records', 'Deal stages', 'Team view'], bars: ['Growth', 'Conversions', 'Insights'], storefront: ['Storefront', 'Collections', 'Brand'],
  phone: ['Product photos', 'Price & reviews', 'Add to cart'], cart: ['Cart', 'Upsells', 'Fast checkout'], coins: ['Cards & wallets', 'Secure', 'Payouts'],
  packages: ['Orders', 'Shipping rules', 'Delivery'], molecule: ['3D scene', 'Real-time', 'Interactive'], cubes: ['3D models', 'Transforms', 'Motion'],
  bounce: ['Timing', 'Easing', 'Physics'], cursor: ['Touch', 'Feedback', 'Delight'], machine: ['Core system', 'Status dial', 'Output'],
};
