/** Public URL of the site, used for canonical URLs, Open Graph and the sitemap.
 *  Priority: SITE_URL env (set it in Vercel once you have a custom domain)
 *  → Vercel's production domain (automatic on Vercel) → localhost. */
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const SITE_NAME = 'Robs';
export const SITE_TITLE = 'Robs — From blueprint to launch';
export const SITE_DESCRIPTION =
  'Robin Berido Jr. — Full Stack & Shopify Developer and Project Lead. Custom Shopify stores, WordPress & HubSpot CMS sites, Laravel web apps, technical SEO/AEO/GEO, and interactive experiences.';

export const CONTACT_EMAIL = 'robinberidojr@gmail.com';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/robin-berido-jr-730992207';

/** "Start a project" link: opens the visitor's email app with a subject line filled in. */
export const mailto = (subject = 'Project Inquiry') => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
