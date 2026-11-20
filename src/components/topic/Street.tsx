'use client';

import * as THREE from 'three';
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { circlePts } from '@/lib/geometry';
import { lerp } from '@/lib/math';
import { Edges, Loop, Seg, lineMats } from './lines';
import { INK, SP, type TopicStore } from './store';
import { TextSprite } from './text';

/* The blueprint "street" that connects every section: grids, ruler, flow chevrons and
   line-art scenery (trees, blocks, cranes, clouds) placed with a seeded random generator. */

type P3 = [number, number, number];

export function Street({ n, hi, store }: { n: number; hi: number; store: TopicStore }) {
  const X0 = -40;
  const X1 = (n - 1) * SP + 40;
  const { LINE, LINE_SOFT } = lineMats();
  const minor = useRef<THREE.GridHelper>(null);
  const major = useRef<THREE.GridHelper>(null);

  useLayoutEffect(() => {
    for (const [g, op] of [[minor.current!, 0.06], [major.current!, 0.16]] as const) Object.assign(g.material, { transparent: true, opacity: op, depthWrite: false });
  }, []);

  /* ruler ticks along the street */
  const { ticks, tickLabels } = useMemo(() => {
    const ticks: P3[] = [];
    const tickLabels: number[] = [];
    for (let x = Math.ceil(X0 / 2) * 2; x <= X1; x += 2) {
      const big = x % 10 === 0;
      ticks.push([x, 0.03, 6.2], [x, 0.03, 6.2 - (big ? 0.9 : 0.4)]);
      if (big) tickLabels.push(x);
    }
    return { ticks, tickLabels };
  }, [X0, X1]);

  /* flow chevrons travelling from one section to the next */
  const chevrons = useMemo(() => {
    const out: { a: number; b: number; k: number; mat: THREE.LineBasicMaterial; ref: { current: THREE.LineSegments | null } }[] = [];
    for (let i = 0; i < n - 1; i++)
      for (let c = 0; c < 7; c++)
        out.push({ a: i * SP + 7, b: (i + 1) * SP - 7, k: c / 7, mat: new THREE.LineBasicMaterial({ color: hi, transparent: true, opacity: 0.8 }), ref: { current: null } });
    return out;
  }, [n, hi]);

  /* scenery (same seed → same skyline on every visit) */
  const scenery = useMemo(() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const items: ReactNode[] = [];
    const movers: { ref: { current: THREE.Object3D | null }; y0: number; ph: number; cable?: { current: THREE.LineSegments | null } }[] = [];
    let key = 0;
    const crane = (x: number, z: number) => {
      const hgt = 13 + rnd() * 4;
      for (let y = 0; y < hgt; y += 1.2) items.push(<Edges key={key++} geo={new THREE.BoxGeometry(0.9, 1.2, 0.9)} position={[x, y + 0.6, z]} />);
      const jl = 9;
      const jx = x - 2;
      items.push(<Edges key={key++} geo={new THREE.BoxGeometry(jl, 0.7, 0.7)} position={[jx + jl / 2 - 2, hgt + 0.35, z]} mat={LINE} />);
      items.push(<Edges key={key++} geo={new THREE.BoxGeometry(1.4, 1, 1)} position={[x - 3.2, hgt + 0.6, z]} mat={LINE} />);
      items.push(<Seg key={key++} pts={[[x, hgt + 0.7, z], [x, hgt + 2.4, z], [x, hgt + 2.4, z], [jx + jl - 2.5, hgt + 0.7, z], [x, hgt + 2.4, z], [x - 3.6, hgt + 0.7, z]]} />);
      const hookX = jx + jl - 3.5;
      const cable = { current: null as THREE.LineSegments | null };
      const hook = { current: null as THREE.Object3D | null };
      items.push(<Seg key={key++} ref={(el) => { cable.current = el; }} pts={[[hookX, hgt, z], [hookX, hgt - 5, z]]} />);
      items.push(<Edges key={key++} ref={(el) => { hook.current = el; }} geo={new THREE.BoxGeometry(0.9, 0.9, 0.9)} position={[hookX, hgt - 5.5, z]} mat={LINE} />);
      movers.push({ ref: hook, y0: hgt - 5.5, ph: rnd() * 6, cable });
    };
    for (let x = X0 + 6; x < X1 - 4; x += 4.4) {
      if (Array.from({ length: n }, (_, i) => i * SP).some((ox) => Math.abs(ox - x) < 9)) continue;
      const z = -10 - rnd() * 12;
      const kind = rnd();
      if (kind < 0.4) {
        items.push(<Edges key={key++} geo={new THREE.CylinderGeometry(0.18, 0.22, 1.4, 6)} position={[x, 0.7, z]} />);
        items.push(<Edges key={key++} geo={new THREE.IcosahedronGeometry(1 + rnd() * 0.6, 0)} position={[x, 2.2, z]} />);
      } else if (kind < 0.7) {
        const w = 1.6 + rnd() * 2;
        const h = 1.2 + rnd() * 5;
        const d = 1.6 + rnd() * 1.2;
        items.push(<Edges key={key++} geo={new THREE.BoxGeometry(w, h, d)} position={[x, h / 2, z]} />);
        const fl: P3[] = [];
        for (let y = 1.2; y < h; y += 1.2) fl.push([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2]);
        if (fl.length) items.push(<Seg key={key++} pts={fl} mat={LINE_SOFT} />);
      } else if (kind < 0.82) crane(x, z - 4);
      else {
        const cy = 10 + rnd() * 5;
        const grp = { current: null as THREE.Object3D | null };
        items.push(
          <group key={key++} ref={(el) => { grp.current = el; }} position={[x, cy, z - 4]}>
            {([[0, 0, 1], [0.9, -0.2, 0.75], [-0.9, -0.25, 0.7]] as P3[]).map(([cx, cyy, r]) => (
              <Loop key={cx} pts={circlePts(cx, cyy, 0, r, 32)} mat={LINE_SOFT} />
            ))}
          </group>,
        );
        movers.push({ ref: grp, y0: cy, ph: rnd() * 6 });
      }
    }
    return { items, movers };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  useLayoutEffect(() => {
    const move = (time: number) => {
      chevrons.forEach((c) => {
        const u = (c.k + time * 0.18) % 1;
        c.ref.current?.position.set(lerp(c.a, c.b, u), 0, 7.5);
        c.mat.opacity = Math.sin(u * Math.PI) * 0.85;
      });
      scenery.movers.forEach(({ ref, y0, ph, cable }) => {
        const yy = y0 + Math.sin(time * (cable ? 0.5 : 0.6) + ph) * (cable ? 1.6 : 0.3);
        if (ref.current) ref.current.position.y = yy;
        if (cable?.current) {
          const a = cable.current.geometry.attributes.position as THREE.BufferAttribute;
          a.setY(1, yy + 0.45);
          a.needsUpdate = true;
        }
      });
    };
    store.movers.push(move);
    return () => {
      store.movers.splice(store.movers.indexOf(move), 1);
    };
  }, [chevrons, scenery, store]);

  return (
    <>
      <gridHelper ref={minor} args={[1200, 1200, INK, INK]} position-y={0.005} />
      <gridHelper ref={major} args={[1200, 240, INK, INK]} position-y={0.008} />
      <Seg pts={[[X0, 0.03, 6.2], [X1, 0.03, 6.2], [X0, 0.03, 8.8], [X1, 0.03, 8.8]]} />
      <Seg pts={ticks} mat={LINE_SOFT} />
      {tickLabels.map((x) => <TextSprite key={x} text={String(x / 10)} h={0.45} position={[x, 0.2, 5]} />)}
      {chevrons.map((c, i) => (
        <Seg key={i} ref={(el) => { c.ref.current = el; }} pts={[[-0.5, 0.04, -0.55], [0.3, 0.04, 0], [0.3, 0.04, 0], [-0.5, 0.04, 0.55]]} mat={c.mat} />
      ))}
      {scenery.items}
    </>
  );
}
