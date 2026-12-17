import type { BuildingId } from '@/content/schema';

/* The six city buildings in scroll order — plain data, no three.js, so the page UI can use it without
   loading the 3D bundle. The 3D models are attached in ./models (PROJECTS). */

export const COL = {
  bg: 0xe9f0f7, white: 0xf7f9fc, pale: 0xdde8f2, mid: 0xb6c8da, steel: 0x8ea6bd, navy: 0x1f3347,
  blue: 0x2f6bff, yellow: 0xffc83d, window: 0xa9c0d6, ball: 0x50657a,
};

export interface Building {
  id: BuildingId;
  /** ground position [x, z] */
  pos: [number, number];
  accent: number;
  /** fixed camera angle (otherwise derived from the position) */
  hero?: number;
  /** where the topic's section "satellites" sit, relative to the building [x, z] — on the outer side, clear of the pipes */
  sats: [number, number][];
}

export const BUILDINGS: Building[] = [
  { id: 'wp', pos: [-12, -10], accent: COL.blue,
    sats: [[-7.5, 3.5], [-7.5, -2.5], [-3, -6.5], [3, -6.5]] },
  { id: 'toolkit', pos: [-1, -17], accent: 0x14b8a6,
    sats: [[-6, -6], [-1.5, -7.2], [3, -7.2], [7.5, -6]] },
  { id: 'laravel', pos: [11, -11], accent: 0xff4b3e,
    sats: [[6.5, 3], [6.5, -3], [2.5, -7], [-3.5, -7]] },
  { id: 'hubspot', pos: [11, 11], accent: 0xff7a45,
    sats: [[7, -3], [7, 3], [3.5, 6.5], [-2.5, 6.5]] },
  { id: 'shopify', pos: [-11, 11], accent: 0x2fbf71,
    sats: [[-7.5, -3], [-7.5, 3], [-3.5, 6.5], [2.5, 6.5]] },
  { id: 'react', pos: [0, 0], hero: 0, accent: COL.blue,
    sats: [[5.5, -6.5], [8, 0], [0, 8.5], [-8, 0]] },
];
