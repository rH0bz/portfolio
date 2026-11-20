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
  'Robin Berido Jr. — full stack developer and project lead. Websites, online stores, marketing sites and custom web apps that help businesses grow.';
