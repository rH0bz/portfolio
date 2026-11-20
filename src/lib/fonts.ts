import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';

// Self-hosted at build time by next/font (no request to Google from the visitor's browser).
export const sans = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans', display: 'swap' });
export const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-mono', display: 'swap' });
