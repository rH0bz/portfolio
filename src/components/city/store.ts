import * as THREE from 'three';
import type { Project } from './models';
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
  clock: { time: number; dt: number };
  buildings: (BuildingRT | undefined)[];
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
    labelsWrap?: HTMLDivElement | null;
    hero?: HTMLElement | null;
    herofade?: HTMLElement | null;
    cue?: HTMLElement | null;
    dots?: HTMLElement | null;
    bubble?: HTMLElement | null;
    bpveil?: HTMLElement | null;
  };
  /** joystick / up-down buttons (written by the free-play UI) */
  joy: THREE.Vector2;
  upDown: number;
  /** set by <CityExperience> once it knows we came back from a topic page */
  returning: boolean;
  setUI: (patch: Partial<CityUI>) => void;
  /** actions implemented by the director */
  api: {
    goTo: (i: number) => void;
    scrollToEnd: () => void;
    openBlueprint: (i: number, href: string) => void;
    enterFree: () => void;
    exitFree: () => void;
  };
}

export function createCityStore(): CityStore {
  const noop = () => {};
  return {
    clock: { time: 0, dt: 0 },
    buildings: [],
    pipes: [],
    dom: { sections: [], labels: [] },
    joy: new THREE.Vector2(),
    upDown: 0,
    returning: false,
    setUI: noop,
    api: { goTo: noop, scrollToEnd: noop, openBlueprint: noop, enterFree: noop, exitFree: noop },
  };
}
