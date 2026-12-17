import type * as THREE from 'three';
import type { Project } from './models';
import type { SatDef } from './satData';
import type { Bits } from '@/three/bits';

/** Live data for one building, registered by <Building> once it has measured itself. */
export interface BuildingRT {
  i: number;
  p: Project;
  solid: THREE.Plane; // clips the clay (reveals upwards)
  wire: THREE.Plane; // clips the blueprint lines (above the build line)
  box: THREE.Box3;
  size: THREE.Vector3;
  center: THREE.Vector3;
  radius: number;
  top: number;
  minY: number;
  h: number;
  heroAngle: number;
  ring: THREE.LineLoop;
  glow: THREE.Mesh;
  padMat: THREE.MeshStandardMaterial;
  padLine: THREE.LineSegments<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  ct: number; // compile progress 0..1
  done: boolean;
  v: number; // compile speed
  txt: string;
}

/** A small topic-section model ("satellite") next to its building. */
export interface SatRT {
  idx: number; // index in store.sats
  bi: number; // building index
  j: number; // 0..3 → topic section j + 1
  label: string;
  href: string; // /websites#seo-ready
  center: THREE.Vector3;
  top: number;
  minY: number;
  hitBox: THREE.Box3;
  solid: THREE.Plane;
  wire: THREE.Plane;
  solids: THREE.Material[];
  wireMat: THREE.LineBasicMaterial;
  padMat: THREE.MeshStandardMaterial;
  padLine: THREE.LineLoop<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  road: THREE.Object3D;
  dash: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  roadLen: number;
  h: number;
  ct: number;
  done: boolean;
}

export interface PipeRT {
  id: string;
  path: THREE.CurvePath<THREE.Vector3>;
  len: number;
  tube: THREE.Mesh;
  total: number;
  sleeves: [THREE.Mesh, number][];
  balls: THREE.Mesh[];
  dash: THREE.Line;
  k: number;
}

export interface RobotRT {
  group: THREE.Group;
  eye: THREE.Mesh;
  happy: THREE.Group;
  antBall: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  beam: THREE.Mesh;
}

export interface CityUI {
  active: number;
  card: number; // which project card is visible (-1 none)
  done: boolean[];
  pct: number;
  outro: boolean;
  free: boolean;
  bubble: string;
  bubbleOn: boolean;
  hint: string;
  hintOn: boolean;
}

export interface CityStore {
  /** content (from content/*.json via props): satellite definitions, building names, robot lines */
  satDefs: SatDef[];
  names: string[];
  says: string[];
  fly: string;
  clock: { time: number; dt: number };
  /** the live renderer and scene, read by the "How this site is built" panel for its live stats */
  gl?: THREE.WebGLRenderer;
  scene?: THREE.Scene;
  buildings: (BuildingRT | undefined)[];
  sats: (SatRT | undefined)[];
  /** satellite highlighted from the UI (card section links), -1 = none */
  hoverSat: number;
  pipes: PipeRT[];
  robot?: RobotRT;
  bits?: Bits;
  ground?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  grid?: THREE.GridHelper;
  gridW?: THREE.GridHelper;
  dom: {
    sections: (HTMLElement | null)[];
    intro?: HTMLElement | null;
    contact?: HTMLElement | null;
    labels: (HTMLDivElement | null)[];
    satLabels: (HTMLDivElement | null)[];
    labelsWrap?: HTMLDivElement | null;
    hero?: HTMLElement | null;
    herofade?: HTMLElement | null;
    cue?: HTMLElement | null;
    dots?: HTMLElement | null;
    bubble?: HTMLElement | null;
    bpveil?: HTMLElement | null;
    /** light fade used to cut (instead of fly through the city) to a building 2+ away */
    cut?: HTMLElement | null;
  };
  /** joystick / up-down buttons (written by the free-play UI); joystick is -1…1 per axis */
  joy: { x: number; y: number; set(x: number, y: number): void };
  upDown: number;
  /** set by <CityExperience> once it knows we came back from a topic page */
  returning: boolean;
  setUI: (patch: Partial<CityUI>) => void;
  /** actions implemented by the director */
  api: {
    goTo: (i: number) => void;
    scrollToEnd: () => void;
    openBlueprint: (i: number, href: string) => void;
    /** open a topic page at one section, zooming into that satellite */
    openSection: (satIdx: number) => void;
    enterFree: () => void;
    exitFree: () => void;
  };
}

export function createCityStore(init: Pick<CityStore, 'satDefs' | 'names' | 'says' | 'fly'>): CityStore {
  const noop = () => {};
  return {
    ...init,
    clock: { time: 0, dt: 0 },
    buildings: [],
    sats: [],
    hoverSat: -1,
    pipes: [],
    dom: { sections: [], labels: [], satLabels: [] },
    joy: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } },
    upDown: 0,
    returning: false,
    setUI: noop,
    api: { goTo: noop, scrollToEnd: noop, openBlueprint: noop, openSection: noop, enterFree: noop, exitFree: noop },
  };
}

/** Fills the progress bar on the "Back to …" veil (0…1). Steps: page ready, 3D code loaded, shaders
    compiled, city positioned — then the director dissolves the veil. */
export function veilProgress(store: CityStore, p: number) {
  const bar = store.dom.bpveil?.querySelector<HTMLElement>('.vbar b');
  if (bar && store.returning) bar.style.width = `${Math.round(Math.max(p, parseFloat(bar.style.width) / 100 || 0) * 100)}%`;
}
