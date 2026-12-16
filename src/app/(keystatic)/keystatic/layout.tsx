import type { Metadata } from 'next';
import KeystaticApp from './keystatic';
import { editorEnabled } from './editor';

/* Content editor (Keystatic). Its own root layout: none of the site's CSS or 3D code loads here. */

export const metadata: Metadata = { title: 'Content editor', robots: { index: false, follow: false } };

export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        {editorEnabled ? (
          <KeystaticApp />
        ) : (
          <p style={{ font: '16px system-ui, sans-serif', padding: 40 }}>The content editor isn’t set up on this deployment yet.</p>
        )}
      </body>
    </html>
  );
}
