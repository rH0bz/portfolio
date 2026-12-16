import type { ArtKind } from '@/content/projects';

/* Generated preview illustrations for project cards and the project popup (SVG strings).
   Flat UI mock-ups tinted with the topic's accent colour; replace with real screenshots via WorkItem.images. */

export type ArtView = 'home' | 'inner' | 'mobile';

interface Pal { a: string; s: string; bg: string; card: string; ink: string; line: string; line2: string }

const W = 400;
const H = 250;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r = (x: number, y: number, w: number, h: number, fill: string, rx = 4, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${extra}/>`;

function palette(accent: string, soft: string, dark: boolean): Pal {
  return dark
    ? { a: accent, s: '#2a2950', bg: '#1c1b3a', card: '#24234a', ink: '#e9e8ff', line: '#3b3a6b', line2: '#4a4980' }
    : { a: accent, s: soft, bg: soft, card: '#ffffff', ink: '#1f3347', line: '#dfe7f0', line2: '#c7d4e2' };
}

/** text lines: a stack of rounded bars */
const lines = (x: number, y: number, ws: number[], c: string, h = 5, gap = 10) => ws.map((w, i) => r(x, y + i * gap, w, h, c, h / 2)).join('');

const ART: Record<ArtKind, (p: Pal) => string> = {
  site: (p) =>
    r(0, 0, W, H, p.bg, 0) +
    r(22, 20, 56, 8, p.ink, 4) + range(3).map((i) => r(300 + i * 28, 21, 20, 6, p.line2, 3)).join('') +
    r(22, 56, 170, 13, p.ink, 6) + r(22, 76, 130, 13, p.ink, 6) + lines(22, 102, [160, 120], p.line2) + r(22, 128, 68, 16, p.a, 8) +
    r(220, 48, 158, 112, p.card, 10) + lines(236, 64, [126, 126, 126], p.line, 8, 16) + r(236, 128, 126, 16, p.a, 8) +
    r(0, 178, W, 72, p.card, 0) + range(5).map((i) => r(28 + i * 72, 204, 52, 10, p.line, 5)).join(''),

  landing: (p) =>
    r(0, 0, W, H, p.bg, 0) +
    r(22, 22, 160, 12, p.ink, 6) + r(22, 42, 110, 12, p.ink, 6) + lines(22, 66, [150, 130, 90], p.line2) + range(3).map((i) => r(22 + i * 54, 104, 44, 44, p.card, 8) + r(32 + i * 54, 114, 24, 24, p.a, 12, ' opacity=".35"')).join('') +
    r(230, 18, 150, 214, p.card, 12) + r(246, 34, 80, 8, p.ink, 4) + range(4).map((i) => r(246, 56 + i * 30, 118, 20, p.bg, 6)).join('') + r(246, 182, 118, 22, p.a, 11) +
    r(22, 170, 190, 62, p.card, 10) + lines(36, 186, [140, 110, 160], p.line, 6, 12),

  dashboard: (p) =>
    r(0, 0, W, H, p.bg, 0) + r(0, 0, 64, H, p.ink, 0) + range(6).map((i) => r(14, 24 + i * 24, 36, 6, i === 1 ? p.a : 'rgba(255,255,255,.35)', 3)).join('') +
    range(3).map((i) => r(78 + i * 106, 16, 96, 46, p.card, 8) + r(90 + i * 106, 28, 36, 6, p.line2, 3) + r(90 + i * 106, 42, 52, 10, i === 0 ? p.a : p.ink, 5)).join('') +
    r(78, 74, 202, 160, p.card, 10) +
    `<polyline points="96,200 128,170 160,182 196,140 232,150 262,104" fill="none" stroke="${p.a}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<polyline points="96,214 128,196 160,204 196,180 232,190 262,170" fill="none" stroke="${p.line2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    r(290, 74, 96, 160, p.card, 10) +
    `<circle cx="338" cy="140" r="28" fill="none" stroke="${p.line}" stroke-width="11"/><circle cx="338" cy="140" r="28" fill="none" stroke="${p.a}" stroke-width="11" stroke-dasharray="120 176" transform="rotate(-90 338 140)"/>` +
    lines(312, 190, [52, 36], p.line2, 6, 12),

  kanban: (p) =>
    r(0, 0, W, H, p.bg, 0) +
    range(3).map((c) => {
      const x = 18 + c * 126;
      return r(x, 16, 114, 220, p.card, 8, ' opacity=".7"') + r(x + 10, 28, 46, 7, [p.ink, p.a, p.line2][c], 3) +
        range(3 - (c === 2 ? 1 : 0)).map((i) => r(x + 8, 48 + i * 58, 98, 48, p.card, 6) + lines(x + 18, 60 + i * 58, [64, 46], c === 1 && i === 0 ? p.a : p.line2, 5, 12)).join('');
    }).join(''),

  table: (p) =>
    r(0, 0, W, H, p.card, 0) + r(18, 18, 90, 10, p.ink, 5) + r(300, 14, 82, 18, p.a, 9) + r(18, 44, 364, 16, p.bg, 4) +
    range(8).map((i) => {
      const y = 72 + i * 21;
      const pill = [p.a, '#ffb4a8', '#b8e6c4', p.line2][i % 4];
      return r(22, y, 110, 6, p.line2, 3) + r(150, y, 64, 6, p.line, 3) + r(240, y - 2, 40, 10, pill, 5, ' opacity=".8"') + r(310, y, 60, 6, p.line, 3);
    }).join(''),

  shop: (p) =>
    r(0, 0, W, H, p.bg, 0) + r(18, 16, 60, 9, p.ink, 4) + r(340, 13, 42, 15, p.a, 7) +
    range(4).map((i) => {
      const x = 18 + i * 92;
      return r(x, 40, 80, 96, p.card, 8) + `<circle cx="${x + 40}" cy="80" r="22" fill="${p.a}" opacity="${i % 2 ? 0.45 : 0.85}"/>` + r(x + 8, 146, 56, 7, p.line2, 3) + r(x + 8, 160, 30, 7, p.a, 3);
    }).join('') +
    r(18, 184, 364, 48, p.card, 10) + r(32, 202, 140, 8, p.line2, 4) + r(290, 196, 80, 22, p.a, 11),

  api: (p) => {
    const nodes: [number, number][] = [[70, 60], [70, 190], [330, 60], [330, 190], [200, 32]];
    return r(0, 0, W, H, p.bg, 0) +
      nodes.map(([x, y]) => `<path d="M200 125 L${x} ${y}" stroke="${p.line2}" stroke-width="2" stroke-dasharray="5 5"/>`).join('') +
      nodes.map(([x, y], i) => r(x - 40, y - 17, 80, 34, p.card, 8) + r(x - 28, y - 5, i === 4 ? 40 : 30, 10, i === 4 ? p.a : p.ink, 5)).join('') +
      `<circle cx="200" cy="125" r="34" fill="${p.a}"/><circle cx="200" cy="125" r="18" fill="none" stroke="#fff" stroke-width="4"/>`;
  },

  cubes: (p) => {
    // isometric grid of wireframe cubes, the centre one filled
    const cube = (cx: number, cy: number, s: number, fill: boolean) => {
      const t = `${cx},${cy - s} ${cx + s * 1.73},${cy} ${cx},${cy + s} ${cx - s * 1.73},${cy}`;
      const l = `${cx - s * 1.73},${cy} ${cx},${cy + s} ${cx},${cy + s * 2.6} ${cx - s * 1.73},${cy + s * 1.6}`;
      const rr = `${cx + s * 1.73},${cy} ${cx},${cy + s} ${cx},${cy + s * 2.6} ${cx + s * 1.73},${cy + s * 1.6}`;
      const st = `stroke="${p.a}" stroke-width="1.6" stroke-linejoin="round"`;
      return `<polygon points="${l}" fill="${p.a}" fill-opacity=".12" ${st}/><polygon points="${rr}" fill="${p.a}" fill-opacity=".2" ${st}/><polygon points="${t}" fill="${p.a}" fill-opacity="${fill ? 1 : 0.18}" ${st}/>`;
    };
    const cells: [number, number][] = [[0, -2], [-1, -1], [1, -1], [-2, 0], [0, 0], [2, 0], [-1, 1], [1, 1], [0, 2]];
    return r(0, 0, W, H, p.bg, 0) + r(0, 20, 90, 12, p.line2, 6) + r(0, 40, 56, 8, p.line, 4) +
      cells.map(([i, j]) => cube(200 + i * 40, 106 + j * 23, 23, i === 0 && j === 0)).join('') + r(330, 214, 90, 20, p.a, 10);
  },
};

/** generic inner page: header, title, text column + image + sidebar cards */
const inner = (p: Pal) =>
  r(0, 0, W, H, p.card, 0) + r(0, 0, W, 34, p.bg, 0) + r(18, 13, 50, 8, p.ink, 4) + range(3).map((i) => r(290 + i * 32, 14, 22, 6, p.line2, 3)).join('') +
  r(18, 50, 70, 6, p.line2, 3) + r(18, 64, 200, 13, p.ink, 6) + lines(18, 90, [240, 220, 236, 180], p.line, 6, 12) +
  r(18, 146, 240, 88, p.bg, 8) + `<circle cx="138" cy="190" r="22" fill="${p.a}" opacity=".7"/>` +
  r(276, 50, 106, 84, p.bg, 8) + lines(288, 64, [70, 56, 80], p.line2, 6, 14) + r(288, 108, 60, 14, p.a, 7) +
  r(276, 146, 106, 88, p.bg, 8) + lines(288, 160, [80, 64, 72, 50], p.line2, 6, 14);

/** phone frame with a simplified version of the page */
const mobile = (p: Pal, kind: ArtKind) => {
  const x = 150;
  const y = 14;
  const body =
    kind === 'cubes'
      ? `<rect x="${x + 10}" y="${y + 36}" width="80" height="80" rx="6" fill="${p.a}" opacity=".25"/><rect x="${x + 30}" y="${y + 56}" width="40" height="40" rx="4" fill="${p.a}"/>`
      : r(x + 10, y + 36, 80, 52, p.s === p.bg ? p.card : p.s, 6) + r(x + 22, y + 48, 40, 8, p.ink, 4) + r(x + 22, y + 62, 56, 6, p.line2, 3);
  return r(0, 0, W, H, p.bg, 0) +
    `<circle cx="70" cy="125" r="40" fill="${p.a}" opacity=".18"/><circle cx="330" cy="125" r="22" fill="${p.a}" opacity=".18"/>` +
    r(x, y, 100, 222, p.ink, 16) + r(x + 5, y + 5, 90, 212, p.card, 12) + r(x + 36, y + 11, 28, 5, p.line2, 3) +
    r(x + 10, y + 22, 40, 6, p.ink, 3) + body + lines(x + 10, y + 100, [80, 64, 72], p.line, 6, 14) +
    r(x + 10, y + 150, 80, 22, p.bg, 6) + r(x + 10, y + 182, 80, 18, p.a, 9);
};

export function projectArt(kind: ArtKind, view: ArtView, accent: string, soft: string, dark = false, label = 'Project preview') {
  const p = palette(accent, soft, dark);
  const body = view === 'mobile' ? mobile(p, kind) : view === 'inner' && kind !== 'cubes' ? inner(p) : ART[kind](p);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
}
