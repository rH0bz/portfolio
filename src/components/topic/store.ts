import type * as THREE from 'three';
import type { Sparks } from './Sparks';

export const SP = 32; // distance between sections along the street (x)
export const INK = 0xffffff;
export const PAPER = 0x1d4e9e;

export interface Callout {
  mat: THREE.LineBasicMaterial;
  sprite: THREE.Sprite;
  group: THREE.Group;
}

/** Live data for one section's model, registered by <Station> once measured. */
export interface StationRT {
  i: number;
  x: number;
  reveal: THREE.Plane;
  ghost: THREE.Plane;
  box: THREE.Box3;
  size: THREE.Vector3;
  top: number;
  ring: THREE.LineLoop;
  glow: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  callouts: Callout[];
  h: number;
  ct: number;
  v: number;
  done: boolean;
  doneT: number;
}

export interface TopicUI {
  k: number;
  show: boolean;
  done: boolean[];
}

export interface TopicStore {
  n: number;
  /** section to open at (from the URL hash, e.g. /websites#seo-ready) */
  start: number;
  clock: { time: number; dt: number };
  stations: (StationRT | undefined)[];
  /** chevrons, cranes, clouds… animated every frame */
  movers: ((time: number) => void)[];
  sparks?: Sparks;
  dom: {
    trackBar?: HTMLElement | null;
    cue?: HTMLElement | null;
    mmDot?: SVGCircleElement | null;
    mmPulse?: SVGCircleElement | null;
    /** blueprint fade used to cut (instead of glide) to a far-away section */
    cut?: HTMLElement | null;
  };
  /** called once the 3D has compiled and is about to draw (the loader waits for it) */
  onSceneReady: () => void;
  setUI: (patch: Partial<TopicUI>) => void;
  api: { goTo: (i: number) => void };
}

export function createTopicStore(n: number): TopicStore {
  return {
    n,
    start: 0,
    clock: { time: 0, dt: 0 },
    stations: [],
    movers: [],
    dom: {},
    setUI: () => {},
    onSceneReady: () => {},
    api: { goTo: () => {} },
  };
}
