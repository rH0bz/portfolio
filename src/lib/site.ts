import site from '../../content/site.json';

/* Site-wide settings. The values come from content/site.json (validated at build by src/content/load.ts);
   only the URL is resolved here, at build time. */

/** Public URL of the site, used for canonical URLs, Open Graph and the sitemap.
 *  Priority: SITE_URL env (set it in Vercel once you have a custom domain)
 *  → Vercel's production domain (automatic on Vercel) → localhost. */
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const SITE_NAME = site.name;
export const SITE_TITLE = site.title;
export const SITE_DESCRIPTION = site.description;
export const CONTACT_EMAIL = site.email;
export const LINKEDIN_URL = site.linkedin;

/** "Start a project" link: opens the visitor's email app with a subject line filled in. */
export const mailto = (subject = 'Project Inquiry') => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
