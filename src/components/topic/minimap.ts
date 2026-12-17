import { pad2 } from '@/lib/math';

/** The "site plan" minimap (top right of a topic page): SVG width, side padding, x of section i of n.
    Three-free: shared by the page UI and the 3D director. */
const MW = 230;
const MP = 18;
export const MINIMAP = { MW, MP, x: (i: number, n: number) => MP + (MW - MP * 2) * (n === 1 ? 0.5 : i / (n - 1)), pad2 };
