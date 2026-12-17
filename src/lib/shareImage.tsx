import { ImageResponse } from 'next/og';

/* Link-preview images (LinkedIn, Slack, Messenger, X…), drawn at build time from content.
   Used by app/(city)/opengraph-image.tsx and app/(topic)/[slug]/opengraph-image.tsx. */

export const SHARE_SIZE = { width: 1200, height: 630 };

export function shareImage(o: {
  /** small line at the top, e.g. the job title */
  kicker: string;
  title: string;
  /** part of the title drawn in the highlight colour */
  highlight?: string;
  footer: string;
  /** light = home page (city), dark = topic page (blueprint) */
  theme: 'light' | 'dark';
  accent: string;
}) {
  const dark = o.theme === 'dark';
  const bg = dark ? '#1d4e9e' : '#e9f0f7';
  const ink = dark ? '#ffffff' : '#1f3347';
  const grid = dark ? 'rgba(255,255,255,.14)' : 'rgba(31,51,71,.07)';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          padding: '72px 80px', background: bg, color: ink,
          backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 600, color: dark ? 'rgba(255,255,255,.8)' : o.accent }}>{o.kicker}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', fontSize: 84, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2, maxWidth: 1000 }}>
          {o.title}
          {o.highlight && <span style={{ color: dark ? '#9fd0ff' : o.accent, marginLeft: 22 }}>{o.highlight}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 28, color: dark ? 'rgba(255,255,255,.75)' : '#4c6176' }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: dark ? '#9fd0ff' : o.accent, marginRight: 16 }} />
          {o.footer}
        </div>
      </div>
    ),
    SHARE_SIZE,
  );
}
