import { MathUtils } from 'three';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = MathUtils.lerp;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const pad2 = (n: number) => String(n).padStart(2, '0');
