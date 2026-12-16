'use client';

/* The six project buildings on the main page. Each model is plain JSX built from <Part>s;
   the surrounding <Building> gives every part its clay material + blueprint edges. */

import { memo, type ComponentType } from 'react';
import { AnimGroup, Molecule, Part } from '@/three/kit';
import { Cyl, RB, Sph, Tor, cRingGeo, gearGeo } from '@/lib/geometry';

export const COL = {
  bg: 0xe9f0f7, white: 0xf7f9fc, pale: 0xdde8f2, mid: 0xb6c8da, steel: 0x8ea6bd, navy: 0x1f3347,
  blue: 0x2f6bff, yellow: 0xffc83d, window: 0xa9c0d6, ball: 0x50657a,
};
const HALF_PI = Math.PI / 2;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const WpModel = memo(function WpModel() {
  return (
    <>
      <Part geo={RB(7, 0.5, 5)} color={COL.white} p={[0, 0.25, 0]} />
      <Part geo={RB(2.8, 9, 2.8, 0.2)} color={COL.pale} p={[-1.3, 5, -0.3]} />
      <Part geo={RB(2.3, 6.4, 2.3, 0.2)} color={0xc9d8e8} p={[1.7, 3.7, 0.7]} />
      {range(7).flatMap((r) =>
        range(3).flatMap((c) => [
          <Part key={`a${r}${c}`} geo={RB(0.5, 0.62, 0.08, 0.04)} color={0xbcd0e3} p={[-1.3 + (c - 1) * 0.78, 1.8 + r * 1.12, 1.12]} noWire />,
          <Part key={`b${r}${c}`} geo={RB(0.08, 0.62, 0.5, 0.04)} color={0xbcd0e3} p={[0.12, 1.8 + r * 1.12, -0.3 + (c - 1) * 0.78]} noWire />,
        ]),
      )}
      {range(5).flatMap((r) =>
        range(2).map((c) => (
          <Part key={`c${r}${c}`} geo={RB(0.55, 0.6, 0.08, 0.04)} color={0xa9bfd6} p={[1.7 + (c - 0.5) * 0.85, 1.7 + r * 1.1, 1.87]} noWire />
        )),
      )}
      <Part geo={RB(1.5, 0.5, 1.5, 0.12)} color={COL.white} p={[-1.3, 9.75, -0.3]} />
      <Part geo={Cyl(0.06, 0.06, 1.6, 8)} color={COL.navy} p={[-1.3, 10.8, -0.3]} wa={40} />
      <Part geo={Sph(0.2)} color={COL.blue} p={[-1.3, 11.7, -0.3]} noWire anim={(m, t) => m.scale.setScalar(1 + Math.sin(t * 4) * 0.15)} />
      <Part geo={Cyl(0.8, 0.8, 0.2, 40)} color={COL.blue} p={[2.5, 1.3, 2.2]} rot={[HALF_PI, 0, 0]} />
      <Part geo={Tor(0.48, 0.08, 10, 40)} color={COL.white} p={[2.5, 1.3, 2.33]} noWire />
    </>
  );
});

/** stacked "tool blocks": one per stack on the city (WordPress, Laravel, HubSpot, Shopify, React) */
const TOOL_BLOCKS = [COL.blue, 0xff4b3e, 0xff7a45, 0x2fbf71, 0x6a5cff];

const ToolkitModel = memo(function ToolkitModel() {
  return (
    <>
      <Part geo={RB(8.6, 0.5, 5)} color={COL.white} p={[0, 0.25, 0]} />
      {/* toolbox */}
      <Part geo={RB(4.4, 2.3, 2.6, 0.22)} color={COL.white} p={[-1.4, 1.65, 0]} />
      <Part geo={RB(4.6, 0.4, 2.8, 0.14)} color={0x14b8a6} p={[-1.4, 3, 0]} />
      {[1.25, 2.05].map((y) => <Part key={y} geo={RB(3.8, 0.08, 0.05, 0.03)} color={COL.navy} p={[-1.4, y, 1.32]} noWire />)}
      {[-2.6, -0.2].map((x) => <Part key={x} geo={RB(0.6, 0.18, 0.06, 0.04)} color={COL.yellow} p={[x, 1.65, 1.33]} noWire />)}
      <Part geo={Tor(0.75, 0.12, 10, 28, Math.PI)} color={COL.navy} p={[-1.4, 3.2, 0]} wa={40} />
      {/* wrench leaning on the box */}
      <group position={[1.6, 0.5, 0.9]} rotation={[0, 0, 0.32]}>
        <Part geo={RB(0.36, 3.4, 0.22, 0.1)} color={COL.steel} p={[0, 1.7, 0]} />
        <Part geo={Tor(0.42, 0.15, 10, 28, Math.PI * 1.4)} color={COL.steel} p={[0, 3.6, 0]} rot={[0, 0, -Math.PI * 0.2]} wa={40} />
      </group>
      {/* tool blocks, gently bobbing */}
      {TOOL_BLOCKS.map((c, i) => (
        <Part key={i} geo={RB(0.9, 0.9, 0.9, 0.12)} color={c} p={[3.1, 0.95 + i * 0.95, -0.6]} rot={[0, i * 0.35, 0]} noWire
          anim={(m, t) => (m.rotation.y = i * 0.35 + Math.sin(t * 0.8 + i) * 0.25)} />
      ))}
      {/* floating gear */}
      <Part geo={gearGeo(1, 0.82, 12, 0.35)} color={COL.yellow} p={[-1.4, 6, 0]} wa={30}
        anim={(m, t, dt) => { m.rotation.z += dt * 0.6; m.position.y = 6 + Math.sin(t) * 0.3; }} />
      <Part geo={Sph(0.45)} color={0x14b8a6} p={[-1.4, 6, 0]} noWire anim={(m, t) => (m.position.y = 6 + Math.sin(t) * 0.3)} />
    </>
  );
});

const LaravelModel = memo(function LaravelModel() {
  const needle = RB(0.14, 1.15, 0.08, 0.04);
  needle.translate(0, 0.5, 0);
  return (
    <>
      <Part geo={RB(5, 4.4, 5, 0.35)} color={COL.white} p={[0, 2.2, 0]} />
      <Part geo={Cyl(1.35, 1.35, 0.16, 48)} color={COL.pale} p={[0, 2.2, 2.55]} rot={[HALF_PI, 0, 0]} />
      <Part geo={Cyl(1.35, 1.35, 0.17, 48, false, 0, Math.PI * 0.5)} color={0xffd2cd} p={[0, 2.2, 2.56]} rot={[HALF_PI, 0, 0]} noWire />
      <Part geo={needle} color={COL.navy} p={[0, 2.2, 2.7]} noWire anim={(m, t) => (m.rotation.z = Math.sin(t * 1.3) * 0.9)} />
      <Part geo={Sph(0.2)} color={COL.yellow} p={[0, 2.2, 2.75]} noWire />
      <Part geo={Cyl(0.95, 0.95, 0.45, 40)} color={COL.navy} p={[0, 4.6, 0]} />
      <Part geo={Sph(0.65, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)} color={0xf3f6fa} p={[0, 4.82, 0]} />
      <Part geo={gearGeo(1.25, 1, 10, 0.4)} color={0xff4b3e} p={[2.62, 2.6, -0.6]} rot={[0, HALF_PI, 0]} wa={30} anim={(m, _t, dt) => (m.rotation.z += dt * 0.8)} />
      <Part geo={RB(4.6, 0.35, 1.8, 0.12)} color={COL.mid} p={[-4.7, 0.6, 1]} />
      {range(4).map((k) => <Part key={`a${k}`} geo={Cyl(0.42, 0.42, 0.15, 28)} color={COL.yellow} p={[-4.1, 0.85 + k * 0.17, 1]} wa={40} />)}
      {range(2).map((k) => <Part key={`b${k}`} geo={Cyl(0.42, 0.42, 0.15, 28)} color={COL.yellow} p={[-5.6, 0.85 + k * 0.17, 1]} wa={40} />)}
    </>
  );
});

const HUB_BARS: [number, number, number][] = [[0.5, 1.1, COL.yellow], [1.15, 1.7, COL.blue], [1.8, 0.8, 0xff7a45]];

const HubspotModel = memo(function HubspotModel() {
  return (
    <>
      <Part geo={RB(7, 0.5, 5)} color={COL.white} p={[0, 0.25, 0]} />
      <group position={[0, 2.7, -0.8]} rotation={[-0.25, 0, 0]}>
        <Part geo={RB(6, 3.8, 0.4, 0.2)} color={COL.white} p={[0, 0, 0]} />
        <Part geo={Tor(0.8, 0.24, 14, 48, Math.PI * 1.5)} color={COL.navy} p={[-1.6, 0.2, 0.3]} wa={40} />
        <Part geo={Tor(0.8, 0.24, 14, 24, Math.PI * 0.5)} color={0xff7a45} p={[-1.6, 0.2, 0.3]} rot={[0, 0, Math.PI * 1.5]} noWire />
        {HUB_BARS.map(([x, h, c], i) => (
          <Part key={i} geo={RB(0.42, h, 0.16, 0.06)} color={c} p={[x, -1.1 + h / 2, 0.28]} noWire anim={(m, t) => (m.scale.y = 1 + Math.sin(t * 1.5 + i) * 0.12)} />
        ))}
        <Part geo={RB(2.6, 0.2, 0.08, 0.05)} color={COL.mid} p={[0.9, 1.25, 0.25]} noWire />
      </group>
      <Part geo={Cyl(1.3, 1.3, 0.3, 48, false, 0, Math.PI * 1.45)} color={COL.pale} p={[-1.9, 0.65, 1.3]} wa={40} />
      <Part geo={Cyl(1.3, 1.3, 0.55, 32, false, Math.PI * 1.45, Math.PI * 0.55)} color={COL.navy} p={[-1.9, 0.78, 1.3]} wa={40} />
      <Part geo={gearGeo(1, 0.82, 12, 0.35)} color={COL.yellow} p={[2.5, 6.4, 0.6]} rot={[0, -0.5, 0]} wa={30}
        anim={(m, t, dt) => { m.rotation.z += dt * 0.6; m.position.y = 6.4 + Math.sin(t) * 0.3; }} />
      <Part geo={Sph(0.62)} color={COL.yellow} p={[2.5, 6.4, 0.6]} noWire anim={(m, t) => (m.position.y = 6.4 + Math.sin(t) * 0.3)} />
    </>
  );
});

const ShopifyModel = memo(function ShopifyModel() {
  return (
    <>
      <Part geo={RB(7.6, 0.5, 5.6)} color={COL.white} p={[0, 0.25, 0]} />
      <Part geo={RB(5.2, 3.2, 3.6, 0.25)} color={COL.white} p={[-0.8, 2.1, -0.4]} />
      <Part geo={RB(5.6, 0.35, 4, 0.12)} color={COL.pale} p={[-0.8, 3.85, -0.4]} />
      {range(8).map((i) => (
        <Part key={i} geo={RB(0.65, 0.14, 1.4, 0.05)} color={i % 2 ? 0xffffff : 0x2fbf71} p={[-0.8 - 2.27 + i * 0.65, 3.2, 1.95]} rot={[0.35, 0, 0]} noWire={i % 2 === 1} />
      ))}
      <Part geo={RB(1, 1.9, 0.08, 0.05)} color={COL.navy} p={[-2.3, 1.45, 1.42]} noWire />
      <Part geo={RB(2.2, 1.2, 0.08, 0.05)} color={0xcfe0f2} p={[0.4, 1.9, 1.42]} noWire />
      <Part geo={RB(1.4, 1.7, 0.9, 0.14)} color={0x2fbf71} p={[2.6, 1.35, 1.3]} />
      <Part geo={Tor(0.38, 0.07, 10, 24, Math.PI)} color={COL.navy} p={[2.6, 2.2, 1.3]} wa={40} />
      {range(4).map((k) => <Part key={`a${k}`} geo={Cyl(0.4, 0.4, 0.14, 28)} color={COL.yellow} p={[2.7, 0.57 + k * 0.16, -1.3]} wa={40} />)}
      {range(2).map((k) => <Part key={`b${k}`} geo={Cyl(0.4, 0.4, 0.14, 28)} color={COL.yellow} p={[1.75, 0.57 + k * 0.16, -1.7]} wa={40} />)}
    </>
  );
});

const ReactModel = memo(function ReactModel() {
  return (
    <>
      <Part geo={Cyl(5, 5.2, 0.9, 64)} color={COL.white} p={[0, 0.45, 0]} wa={40} />
      <Part geo={cRingGeo()} color={COL.blue} p={[0, 1, 0]} wa={30} rough={0.45} />
      <Part geo={Cyl(1.75, 1.75, 4, 48, true)} color={0xffffff} p={[0, 3.4, 0]} glass wa={40} />
      <Part geo={Tor(1.75, 0.1, 10, 48)} color={0xffffff} p={[0, 5.4, 0]} rot={[HALF_PI, 0, 0]} noWire />
      {range(6).map((i) => (
        <Part key={i} geo={Sph(0.3)} color={COL.ball} p={[Math.cos(i * 2) * 0.6, 2, Math.sin(i * 2) * 0.6]} noWire
          anim={(m, t) => (m.position.y = 1.7 + ((t * 0.35 + i / 6) % 1) * 3.4)} />
      ))}
      <Molecule radius={2.3} p={[0, 8.2, 0]}
        anim={(m, t, dt) => { m.rotation.y += dt * 0.25; m.rotation.x = Math.sin(t * 0.3) * 0.2; m.position.y = 8.2 + Math.sin(t * 0.9) * 0.25; }} />
    </>
  );
});

export interface Project {
  id: string;
  name: string;
  /** ground position [x, z] */
  pos: [number, number];
  accent: number;
  /** fixed camera angle (otherwise derived from the position) */
  hero?: number;
  Model: ComponentType;
  /** where the topic's section "satellites" sit, relative to the building [x, z] — on the outer side, clear of the pipes */
  sats: [number, number][];
}

export const PROJECTS: Project[] = [
  { id: 'wp', name: 'Business Websites', pos: [-12, -10], accent: COL.blue, Model: WpModel,
    sats: [[-7.5, 3.5], [-7.5, -2.5], [-3, -6.5], [3, -6.5]] },
  { id: 'toolkit', name: 'Toolkit', pos: [-1, -17], accent: 0x14b8a6, Model: ToolkitModel,
    sats: [[-6, -6], [-1.5, -7.2], [3, -7.2], [7.5, -6]] },
  { id: 'laravel', name: 'Custom Web Apps', pos: [11, -11], accent: 0xff4b3e, Model: LaravelModel,
    sats: [[6.5, 3], [6.5, -3], [2.5, -7], [-3.5, -7]] },
  { id: 'hubspot', name: 'Marketing Websites', pos: [11, 11], accent: 0xff7a45, Model: HubspotModel,
    sats: [[7, -3], [7, 3], [3.5, 6.5], [-2.5, 6.5]] },
  { id: 'shopify', name: 'Online Stores', pos: [-11, 11], accent: 0x2fbf71, Model: ShopifyModel,
    sats: [[-7.5, -3], [-7.5, 3], [-3.5, 6.5], [2.5, 6.5]] },
  { id: 'react', name: 'Interactive Experiences', pos: [0, 0], hero: 0, accent: COL.blue, Model: ReactModel,
    sats: [[5.5, -6.5], [8, 0], [0, 8.5], [-8, 0]] },
];
