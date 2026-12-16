/* Project cards shown in each topic's "Work" section (and the detail popup when a card is clicked).

   ⚠️ SAMPLE DATA. Entries marked `sample: true` describe the kind of work on your résumé, but client names,
   years and links are not filled in yet. Replace them with real projects (and real screenshots) before sharing,
   then remove `sample: true`. Only show client work you have permission to show.

   `art` picks the generated preview illustration (see src/components/topic/projectArt.ts).
   To use a real screenshot later, add `images: ['/img/projects/name-home.png', …]` (files in /public). */

export type ArtKind = 'site' | 'landing' | 'dashboard' | 'kanban' | 'table' | 'shop' | 'api' | 'cubes';

export interface WorkItem {
  title: string;
  /** small tag on the card image, e.g. "WordPress" */
  platform: string;
  /** e.g. "Web app", "Custom theme" */
  type: string;
  year?: string;
  client?: string;
  /** one line on the card */
  summary: string;
  /** longer text in the popup (falls back to summary) */
  description?: string;
  skills: string[];
  stack: string[];
  live?: string;
  caseStudy?: string;
  art: ArtKind;
  /** dark preview background */
  dark?: boolean;
  /** real screenshots: [home, inner page, mobile] — replaces the generated art */
  images?: string[];
  sample?: boolean;
}

export const WORK: Record<string, WorkItem[]> = {
  websites: [
    { title: 'Corporate Website Rebuild', platform: 'WordPress', type: 'Custom theme', art: 'site', sample: true,
      summary: 'Custom WordPress theme with reusable blocks the marketing team edits without a developer.',
      description: 'A custom theme and block library built around the brand, replacing a heavy page builder. Editors assemble pages from pre-designed blocks; templates, menus and redirects were mapped before launch.',
      skills: ['Custom themes', 'Block editor', 'Content modelling'], stack: ['WordPress', 'PHP', 'JavaScript'] },
    { title: 'Service Pages & Block Library', platform: 'WordPress', type: 'Block library', art: 'landing', sample: true,
      summary: 'Reusable service, team and FAQ blocks with schema markup built in.',
      skills: ['Reusable blocks', 'Schema markup', 'Responsive layout'], stack: ['WordPress', 'PHP', 'CSS'] },
    { title: 'Speed & Technical SEO Overhaul', platform: 'WordPress', type: 'Optimization', art: 'dashboard', sample: true,
      summary: 'Core Web Vitals, caching and crawl fixes for an existing business site.',
      description: 'Audit and clean-up of an existing site: image and asset optimization, caching, plugin trimming, canonical and redirect fixes, sitemap and structured data.',
      skills: ['Core Web Vitals', 'Technical SEO', 'Caching'], stack: ['WordPress', 'GA4', 'Search Console'] },
    { title: 'Site Migration & DNS Launch', platform: 'WordPress', type: 'Launch', art: 'api', sample: true,
      summary: 'Hosting move with DNS records, SSL and redirects planned for a clean cut-over.',
      skills: ['DNS & SSL', 'Migrations', 'Redirect mapping'], stack: ['WordPress', 'DNS', 'SSL'] },
  ],
  'web-apps': [
    { title: 'Applicant Tracking System', platform: 'Laravel', type: 'Web app', art: 'kanban', sample: true,
      summary: 'Form builder and recruitment pipeline that replaced a shared hiring spreadsheet.',
      description: 'Applicants move through pipeline stages with role-based access for recruiters and managers. Includes a form builder for job applications and a full record history.',
      skills: ['Business logic', 'Role-based access', 'Data modelling'], stack: ['Laravel', 'PHP', 'MySQL'] },
    { title: 'Survey Insights Dashboard', platform: 'Laravel', type: 'Dashboard', art: 'dashboard', sample: true,
      summary: 'Imports survey exports and turns them into filterable charts for leadership.',
      skills: ['Data import', 'Charts', 'Filtering'], stack: ['Laravel', 'MySQL', 'JavaScript'] },
    { title: 'Recruitment API & GA4 Tracking', platform: 'Laravel', type: 'Integration', art: 'api', sample: true,
      summary: 'Recruitment API integration with GA4 source tracking for every application.',
      skills: ['REST APIs', 'GA4 events', 'Attribution'], stack: ['Laravel', 'REST API', 'GA4'] },
    { title: 'Operations Portal', platform: 'Lumen', type: 'Web app', art: 'table', sample: true,
      summary: 'Lumen API with an Angular front-end for orders, approvals and reports.',
      skills: ['API design', 'Approvals', 'Reporting'], stack: ['Lumen', 'Angular', 'MySQL'] },
  ],
  marketing: [
    { title: 'Marketing Site Theme', platform: 'HubSpot', type: 'CMS theme', art: 'site', sample: true,
      summary: 'Drag-and-drop HubSpot theme with custom modules and brand-locked design.',
      skills: ['HubSpot modules', 'Theme fields', 'Brand system'], stack: ['HubSpot CMS', 'HubL', 'JavaScript'] },
    { title: 'Campaign Landing Pages', platform: 'HubSpot', type: 'Campaign', art: 'landing', sample: true,
      summary: 'Reusable campaign module set with smart content and registration forms.',
      skills: ['Landing pages', 'Smart content', 'Forms'], stack: ['HubSpot CMS', 'HubL', 'CSS'] },
    { title: 'Lead Capture & Tracking', platform: 'HubSpot', type: 'Integration', art: 'dashboard', sample: true,
      summary: 'Forms, CTAs and GA4/GTM events wired into CRM contact records and deal stages.',
      skills: ['CRM properties', 'Event tracking', 'Attribution'], stack: ['HubSpot CRM', 'GA4', 'GTM'] },
  ],
  stores: [
    { title: 'Custom Shopify Theme', platform: 'Shopify', type: 'Theme', art: 'shop', sample: true,
      summary: 'Online Store 2.0 theme with custom sections and metafield-driven product pages.',
      skills: ['Liquid', 'OS 2.0 sections', 'Metafields'], stack: ['Shopify', 'Liquid', 'JavaScript'] },
    { title: 'AJAX Cart Drawer', platform: 'Shopify', type: 'Cart flow', art: 'landing', sample: true,
      summary: 'Custom cart drawer on the AJAX Cart API with line-item properties.',
      skills: ['AJAX Cart API', 'UX', 'Performance'], stack: ['Shopify', 'Liquid', 'JavaScript'] },
    { title: 'Order Sync Integration', platform: 'Shopify', type: 'Custom app', art: 'api', sample: true,
      summary: 'Custom app syncing orders and customers with a third-party system via webhooks.',
      skills: ['Admin API', 'Webhooks', 'GraphQL'], stack: ['Shopify', 'Node.js', 'GraphQL'] },
    { title: 'Store Speed & Schema Pass', platform: 'Shopify', type: 'Optimization', art: 'table', sample: true,
      summary: 'App clean-up, asset optimization and Product/FAQ schema for search.',
      skills: ['Core Web Vitals', 'Schema', 'App audit'], stack: ['Shopify', 'Liquid', 'Search Console'] },
  ],
  interactive: [
    { title: '3D Portfolio City', platform: 'Three.js', type: 'Interactive', year: '2026', art: 'cubes', dark: true,
      client: 'Personal project', live: '/',
      summary: 'Scroll-driven 3D portfolio — the site you are on right now.',
      description: 'A scroll-driven city where each service builds from blueprint lines into a clay model, with free-fly mode, blueprint topic pages and generated project art. Built with Next.js and React Three Fiber.',
      skills: ['React Three Fiber', 'three.js', 'Animation'], stack: ['Next.js', 'React', 'TypeScript', 'three.js'] },
    { title: 'Interactive Product Viewer', platform: 'React', type: 'Front-end', art: 'cubes', sample: true,
      summary: 'Component-driven React front-end with a 3D product scene and touch controls.',
      skills: ['3D scenes', 'Touch controls', 'Components'], stack: ['React', 'TypeScript', 'three.js'] },
  ],
};
