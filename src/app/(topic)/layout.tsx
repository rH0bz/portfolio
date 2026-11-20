import type { Viewport } from 'next';
import { mono, sans } from '@/lib/fonts';
import { SITE_URL } from '@/lib/site';
import '@/styles/topic.css';

/* Root layout for the topic pages (blueprint theme). */

export const metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1d4e9e' };

// every visit starts at section 01 — runs before the page paints
const SCROLL_RESET = "if('scrollRestoration' in history)history.scrollRestoration='manual';scrollTo(0,0);";

export default function TopicLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. Grammarly) add attributes to <html>/<body> before React hydrates
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCROLL_RESET }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
