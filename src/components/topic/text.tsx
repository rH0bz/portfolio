'use client';

import * as THREE from 'three';
import { forwardRef, useMemo } from 'react';
import type { V3 } from '@/three/kit';

/* Canvas-drawn text for the blueprint (labels, numbered callouts, big ground numbers). */

let FAMILY = 'system-ui, sans-serif';
/** Called once the self-hosted font has loaded so canvas text uses it. */
export const setTextFamily = (f: string) => (FAMILY = f || FAMILY);

export interface LabelOpts {
  size?: number;
  pad?: number;
  box?: boolean;
  num?: string;
}

export function labelTex(txt: string, { size = 64, pad = 28, box = false, num = '' }: LabelOpts = {}) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const font = `600 ${size}px ${FAMILY}`;
  g.font = font;
  const tw = g.measureText(txt).width;
  const nw = num ? size * 1.5 : 0;
  c.width = Math.ceil(tw + nw + pad * 2 + (num ? 18 : 0));
  c.height = Math.ceil(size * 1.9);
  g.font = font;
  g.textBaseline = 'middle';
  g.lineWidth = 4;
  g.strokeStyle = '#fff';
  g.fillStyle = '#fff';
  if (box) {
    g.fillStyle = 'rgba(29,78,158,.85)';
    g.beginPath();
    g.roundRect(3, 3, c.width - 6, c.height - 6, 14);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
  }
  if (num) {
    g.beginPath();
    g.arc(pad + nw / 2, c.height / 2, size * 0.62, 0, Math.PI * 2);
    g.stroke();
    g.textAlign = 'center';
    g.font = `700 ${size * 0.7}px ${FAMILY}`;
    g.fillText(num, pad + nw / 2, c.height / 2 + 2);
    g.font = font;
  }
  g.textAlign = 'left';
  g.fillText(txt, pad + nw + (num ? 18 : 0), c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { t, aspect: c.width / c.height };
}

interface TextSpriteProps extends LabelOpts {
  text: string;
  h?: number;
  position: V3;
  /** anchor: [0, .5] = left-middle */
  center?: [number, number];
  opacity?: number;
  depthTest?: boolean;
  renderOrder?: number;
  visible?: boolean;
}

export const TextSprite = forwardRef<THREE.Sprite, TextSpriteProps>(function TextSprite(
  { text, h = 0.8, position, center, opacity = 1, depthTest = true, renderOrder = 0, visible = true, ...opts },
  ref,
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { t, aspect } = useMemo(() => labelTex(text, opts), [text]);
  return (
    <sprite ref={ref} position={position} scale={[h * aspect, h, 1]} center={center ? new THREE.Vector2(...center) : undefined} renderOrder={renderOrder} visible={visible}>
      <spriteMaterial map={t} transparent depthWrite={false} depthTest={depthTest} fog={false} opacity={opacity} />
    </sprite>
  );
});

/** Big faint number painted on the ground plane. */
export function GroundText({ text, w, x, z, opacity = 0.16 }: { text: string; w: number; x: number; z: number; opacity?: number }) {
  const { t, aspect } = useMemo(() => labelTex(text, { size: 120, pad: 10 }), [text]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, 0.02, z]}>
      <planeGeometry args={[w, w / aspect]} />
      <meshBasicMaterial map={t} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}
