/* Small math helpers. Kept free of three.js so page UI can import them without loading the 3D bundle. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const pad2 = (n: number) => String(n).padStart(2, '0');
