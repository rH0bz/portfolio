import type { Metadata, Viewport } from 'next';
import { mono, sans } from '@/lib/fonts';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/site';
import '@/styles/city.css';

/* Root layout for the main page (light clay theme).
   The topic pages use their own root layout (blueprint theme), so the two stylesheets never mix;
   moving between them is a full page load, which the blueprint transition is designed around. */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION, url: '/' },
  twitter: { card: 'summary_large_image', title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#e9f0f7' };

// coming back from a topic page: cover the page with the blueprint veil before the first paint, so the
// default home view never flashes while the 3D loads (CityExperience + the director take it from here)
const RETURN_VEIL = "try{if(sessionStorage.getItem('bp-return')==='1')document.documentElement.classList.add('bp-return')}catch(e){}";

export default function CityLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. Grammarly) add attributes to <html>/<body> before React hydrates
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: RETURN_VEIL }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
