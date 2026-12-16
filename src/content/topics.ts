/* Content for the six topic pages (one blueprint "street" per topic).
   Titles may contain <em>…</em> to highlight words. `obj` picks the 3D model (see src/components/topic/models.tsx).
   Section labels also name the small "satellite" tags around each building on the city and the URL hash
   (/websites#process), so keep them short. To add a page: add an entry here — the route, sitemap and city links
   pick it up automatically. */

import { WORK } from './projects';

export type ModelKey =
  | 'browser' | 'blocks' | 'seo' | 'shield' | 'rocket' | 'cloud' | 'gauge' | 'database' | 'gears' | 'board'
  | 'integrations' | 'kanban' | 'envelope' | 'funnel' | 'contacts' | 'bars' | 'storefront' | 'phone' | 'cart'
  | 'coins' | 'packages' | 'molecule' | 'cubes' | 'bounce' | 'cursor' | 'machine';

type Base = { obj: ModelKey; label: string; kick: string; title: string; text: string };
export type Section =
  | (Base & { kind: 'intro'; highlights: string[] })
  | (Base & { kind: 'features'; feats: string[] })
  | (Base & { kind: 'image'; caption: string })
  /** project cards from src/content/projects.ts (WORK[slug]) */
  | (Base & { kind: 'work' })
  | (Base & { kind: 'highlights'; highlights: string[] })
  | (Base & { kind: 'cta' });

export interface Topic {
  slug: string;
  name: string;
  /** building id on the city (Back → /#id) */
  back: string;
  accent: string;
  hi: string;
  soft: string;
  mock: 'site' | 'dashboard' | 'shop';
  /** subject line of the "Start a project" email */
  subject: string;
  sections: Section[];
}

export const TOPICS: Topic[] = [
  {
    slug: 'websites', hi: '#9fd0ff', back: 'wp', name: 'Business Websites', accent: '#2f6bff', soft: '#e4ecff', mock: 'site',
    subject: 'WordPress Website Inquiry',
    sections: [
      { obj: 'browser', label: 'Overview', kind: 'intro', kick: 'Business Websites',
        title: 'Websites your team can <em>actually manage.</em>',
        text: 'Custom WordPress websites designed around your brand—fast, structured for search, and easy for your team to update without relying on bloated page builders.',
        highlights: ['Custom WordPress', 'Reusable Blocks', 'Technical SEO Ready'] },
      { obj: 'blocks', label: 'Build', kind: 'features', kick: "01 · How it's done",
        title: 'Modular WordPress <em>architecture.</em>',
        text: 'Custom themes and reusable blocks let your team publish and edit pages visually without breaking layouts or accumulating plugin bloat.',
        feats: ['Custom Themes & Blocks', 'Lean Plugin Setup', 'Visual Content Editing'] },
      { obj: 'kanban', label: 'Process', kind: 'image', kick: '02 · How development works',
        title: 'Structured from content map <em>to staging.</em>',
        text: 'We map out your page types and editorial workflows first, build clean templates in staging, verify responsiveness, and hand over a clear editing guide.',
        caption: 'Blueprint: Custom WordPress page template & structured content layout' },
      { obj: 'seo', label: 'Speed & SEO', kind: 'highlights', kick: '03 · Speed & SEO',
        title: 'Built for search and <em>Core Web Vitals.</em>',
        text: 'Semantic HTML, schema structured data, image optimization, caching, and security hardening come built into every build.',
        highlights: ['Core Web Vitals', 'Schema & Metadata', 'Security Hardening'] },
      { obj: 'board', label: 'Work', kind: 'work', kick: '04 · Selected work',
        title: 'Websites built to be <em>edited, found and fast.</em>',
        text: 'WordPress builds across custom themes, block libraries, speed and SEO work, and clean launches. Click a card for details.' },
      { obj: 'rocket', label: 'Launch', kind: 'cta', kick: '05 · Launch & how we start',
        title: 'From DNS setup <em>to go-live.</em>',
        text: "Domain and DNS records, SSL, hosting setup and migration are handled as part of every launch. Share your current website or design files, key page types, and what your team wants to edit day to day—and we'll map out the scope." },
    ],
  },
  {
    // TODO: add the hosting/DNS providers you use (e.g. registrars, DNS hosts, managed hosting) to section 03.
    slug: 'toolkit', hi: '#8ff0e3', back: 'toolkit', name: 'Toolkit', accent: '#0fa89b', soft: '#dcf7f3', mock: 'dashboard',
    subject: 'Project Inquiry',
    sections: [
      { obj: 'integrations', label: 'Overview', kind: 'intro', kick: 'Toolkit',
        title: 'The tools behind <em>every build.</em>',
        text: 'The platforms, frameworks and services I use day to day—from Shopify, WordPress and HubSpot to Laravel, React and the hosting and DNS setup that takes a site live.',
        highlights: ['Platforms & CMS', 'Frameworks', 'Hosting & DNS'] },
      { obj: 'browser', label: 'Platforms', kind: 'features', kick: '01 · Platforms & CMS',
        title: 'Built on platforms <em>your team can run.</em>',
        text: 'Shopify (Liquid, Online Store 2.0, Metafields, Admin & Storefront APIs), WordPress custom themes and blocks, and HubSpot CMS modules and templates.',
        feats: ['Shopify & Liquid', 'WordPress', 'HubSpot CMS'] },
      { obj: 'blocks', label: 'Frameworks', kind: 'features', kick: '02 · Frameworks & languages',
        title: 'Full stack, <em>front to back.</em>',
        text: 'Laravel, Lumen and PHP on the back end with MySQL and REST APIs; React, Next.js, Angular, TypeScript and Three.js on the front end; Node.js where it fits.',
        feats: ['Laravel · Lumen · PHP', 'React · Next.js · Angular', 'TypeScript · Node.js · MySQL'] },
      { obj: 'cloud', label: 'Hosting & DNS', kind: 'highlights', kick: '03 · Hosting & DNS',
        title: 'Launched on <em>solid ground.</em>',
        text: 'Domain and DNS records, SSL, hosting setup and site migrations, and deployments on Vercel or AWS EC2—so every site goes live cleanly.',
        highlights: ['Domain & DNS Records', 'SSL & Hosting Setup', 'Deployments & Migrations'] },
      { obj: 'seo', label: 'SEO & AI', kind: 'features', kick: '04 · SEO, analytics & AI workflows',
        title: 'Measured, findable, <em>and built faster.</em>',
        text: 'Technical SEO, AEO/GEO and Core Web Vitals work, tracked with GA4, GTM and Search Console—with AI-assisted workflows (Claude Code, MCP, coding guardrails, automated code review) behind the build.',
        feats: ['GA4 · GTM · Search Console', 'Schema & Core Web Vitals', 'Claude Code · MCP'] },
      { obj: 'rocket', label: 'Start', kind: 'cta', kick: '05 · How we start',
        title: 'Need the right stack <em>for your project?</em>',
        text: "Tell me what you're building and what you already use—and I'll recommend the platform and tools that fit." },
    ],
  },
  {
    slug: 'web-apps', hi: '#ffa79c', back: 'laravel', name: 'Custom Web Apps', accent: '#ff4b3e', soft: '#ffe5e2', mock: 'dashboard',
    subject: 'Custom Web App Inquiry',
    sections: [
      { obj: 'machine', label: 'Overview', kind: 'intro', kick: 'Custom Web Apps',
        title: 'Software tailored to <em>how your team works.</em>',
        text: 'Custom web applications and REST APIs built with Laravel and PHP—replacing manual spreadsheets and disconnected workflows with one dependable system.',
        highlights: ['Laravel & PHP', 'REST APIs', 'Workflow Automation'] },
      { obj: 'integrations', label: 'Build', kind: 'features', kick: "01 · How it's done",
        title: 'Built around real <em>operational workflows.</em>',
        text: 'From applicant tracking systems and survey analytics dashboards to recruitment API integrations with GA4 source tracking and Lumen APIs paired with Angular or React front-ends.',
        feats: ['Custom Business Logic', 'MySQL Data Architecture', 'Third-Party API Sync'] },
      { obj: 'kanban', label: 'Process', kind: 'image', kick: '02 · How development works',
        title: 'Clear data models and <em>guarded code quality.</em>',
        text: 'We define user roles, data schemas, and integrations upfront, build iteratively with coding guardrails and automated code review, and test edge cases before launch.',
        caption: 'Blueprint: Custom operations dashboard & API workflow view' },
      { obj: 'board', label: 'Visibility', kind: 'highlights', kick: '03 · Visibility',
        title: 'Pipelines, permissions, and <em>live reporting.</em>',
        text: 'Centralized records, role-based access control, and live dashboards keep approvals, tasks, and metrics clear across your team.',
        highlights: ['Role-Based Access', 'Live Dashboards', 'Audit-Ready Data'] },
      { obj: 'database', label: 'Work', kind: 'work', kick: '04 · Selected work',
        title: 'Systems that replaced <em>spreadsheets.</em>',
        text: 'Laravel and Lumen apps, dashboards and API integrations built around real workflows. Click a card for details.' },
      { obj: 'gears', label: 'Start', kind: 'cta', kick: '05 · How we start',
        title: 'Tell me what you want <em>to automate.</em>',
        text: 'Describe the manual bottleneck you want to solve, who uses the system, and any external tools or APIs it needs to connect with.' },
    ],
  },
  {
    slug: 'marketing', hi: '#ffbf94', back: 'hubspot', name: 'Marketing Websites', accent: '#ff7a45', soft: '#ffeadf', mock: 'site',
    subject: 'HubSpot Website Inquiry',
    sections: [
      { obj: 'board', label: 'Overview', kind: 'intro', kick: 'Marketing Websites',
        title: 'HubSpot websites <em>connected to your CRM.</em>',
        text: 'HubSpot CMS websites and modular campaign landing pages engineered to capture leads, sync with your CRM, and measure conversion performance.',
        highlights: ['HubSpot CMS', 'CRM Connected', 'GA4 & GTM Tracking'] },
      { obj: 'browser', label: 'Build', kind: 'features', kick: "01 · How it's done",
        title: 'Modular campaign pages <em>for fast launches.</em>',
        text: 'Reusable HubSpot modules and templates let your marketing team assemble new campaign pages and update copy quickly while preserving brand consistency.',
        feats: ['Reusable HubSpot Modules', 'Mobile-First Layouts', 'Fast Campaign Launches'] },
      { obj: 'bars', label: 'Process', kind: 'image', kick: '02 · How development works',
        title: 'Aligned with funnel and <em>attribution goals.</em>',
        text: 'We map out required CRM properties, form flows, and GA4/GTM tracking events before building modules and verifying data capture in HubSpot.',
        caption: 'Blueprint: HubSpot campaign landing page & CRM lead capture flow' },
      { obj: 'funnel', label: 'Lead capture', kind: 'highlights', kick: '03 · Lead capture',
        title: 'Clean lead routing and <em>conversion tracking.</em>',
        text: 'Smart forms, CTAs, and event tracking pass submissions straight into HubSpot contact records and deal stages with clear source attribution.',
        highlights: ['Direct CRM Sync', 'Conversion Tracking', 'Clean Lead Routing'] },
      { obj: 'contacts', label: 'Work', kind: 'work', kick: '04 · Selected work',
        title: 'Campaigns wired <em>into the CRM.</em>',
        text: 'HubSpot themes, landing pages and lead tracking set up for marketing and sales teams. Click a card for details.' },
      { obj: 'envelope', label: 'Start', kind: 'cta', kick: '05 · How we start',
        title: "Let's plan your <em>HubSpot CMS build.</em>",
        text: 'Share your HubSpot portal tier, current campaign or funnel goals, and the CRM workflows your marketing and sales teams rely on.' },
    ],
  },
  {
    slug: 'stores', hi: '#86e8b3', back: 'shopify', name: 'Online Stores', accent: '#2fbf71', soft: '#dff6e9', mock: 'shop',
    subject: 'Shopify Store Inquiry',
    sections: [
      { obj: 'storefront', label: 'Overview', kind: 'intro', kick: 'Online Stores',
        title: 'Custom Shopify stores <em>built to scale.</em>',
        text: 'Custom and advanced Shopify development—combining tailored themes, Online Store 2.0 flexibility, and reliable third-party API integrations.',
        highlights: ['Shopify & Liquid', 'Online Store 2.0', 'APIs & Webhooks'] },
      { obj: 'cart', label: 'Build', kind: 'features', kick: "01 · How it's done",
        title: 'Custom themes, cart flows, <em>and integrations.</em>',
        text: 'Built with Liquid, Online Store 2.0 sections, Metafields, and the AJAX Cart API—plus custom apps and integrations via Admin and Storefront APIs (REST/GraphQL) and webhooks.',
        feats: ['Online Store 2.0 Sections', 'Custom Cart & Metafields', 'REST & GraphQL Integrations'] },
      { obj: 'phone', label: 'Process', kind: 'image', kick: '02 · How development works',
        title: 'Safe theme staging and <em>end-to-end QA.</em>',
        text: 'We audit your current theme, apps, and speed bottlenecks, develop in a duplicate theme or dev store, test cart and webhook flows thoroughly, and publish cleanly.',
        caption: 'Blueprint: Custom Shopify product template & AJAX cart drawer' },
      { obj: 'gauge', label: 'Search & speed', kind: 'highlights', kick: '03 · Search & speed',
        title: 'Core Web Vitals and <em>SEO/AEO/GEO readiness.</em>',
        text: 'Asset optimization, clean Liquid rendering, Product and FAQ schema markup, and streamlined app architecture keep storefronts fast and discoverable.',
        highlights: ['Product & FAQ Schema', 'Core Web Vitals', 'Clean App Architecture'] },
      { obj: 'coins', label: 'Work', kind: 'work', kick: '04 · Selected work',
        title: 'Stores built on <em>Shopify.</em>',
        text: 'Custom themes, cart flows, custom apps and speed work across Shopify stores. Click a card for details.' },
      { obj: 'packages', label: 'Start', kind: 'cta', kick: '05 · How we start',
        title: 'Share your store goals and <em>integration needs.</em>',
        text: 'Send over your store URL, the custom features or platform integrations you need, and your target launch timeline.' },
    ],
  },
  {
    slug: 'interactive', hi: '#c3b9ff', back: 'react', name: 'Interactive Experiences', accent: '#6a5cff', soft: '#ebe8ff', mock: 'site',
    subject: 'Interactive Web Inquiry',
    sections: [
      { obj: 'molecule', label: 'Overview', kind: 'intro', kick: 'Interactive Experiences',
        title: 'Interactive web builds <em>people remember.</em>',
        text: 'Component-driven front-ends and 3D browser experiences built with React, Next.js, TypeScript, and Three.js—like this portfolio you are exploring now.',
        highlights: ['React & Next.js', 'Three.js 3D', 'Responsive UX'] },
      { obj: 'cubes', label: 'Build', kind: 'features', kick: "01 · How it's done",
        title: 'Real-time 3D and <em>purposeful motion.</em>',
        text: 'Modular React and TypeScript interfaces paired with Three.js scenes and smooth transitions—running directly in the browser without external downloads.',
        feats: ['Browser-Based 3D Scenes', 'Purposeful Motion', 'Component Architecture'] },
      { obj: 'bounce', label: 'Process', kind: 'image', kick: '02 · How development works',
        title: 'Prototyped early for <em>feel and performance.</em>',
        text: 'We map out the user journey and interaction states, prototype viewport performance early across desktop and mobile, and refine controls until everything feels natural.',
        caption: 'Blueprint: Interactive 3D scene & viewport control layout' },
      { obj: 'cursor', label: 'Usability', kind: 'highlights', kick: '03 · Usability',
        title: 'Smooth performance <em>across devices.</em>',
        text: 'Optimized 3D assets, progressive loading, keyboard and touch controls, and clear fallback states keep interactive pages responsive on any screen.',
        highlights: ['Optimized Assets', 'Keyboard & Touch Ready', 'Cross-Device UX'] },
      { obj: 'browser', label: 'Work', kind: 'work', kick: '04 · Selected work',
        title: 'Built for <em>the browser.</em>',
        text: 'React and Three.js work, including the 3D portfolio you are exploring. Click a card for details.' },
      { obj: 'rocket', label: 'Start', kind: 'cta', kick: '05 · How we start',
        title: 'Have an interactive <em>concept in mind?</em>',
        text: "Share your idea, visual references, and the key story or action you want visitors to experience—and we'll scope the build." },
    ],
  },
];

export const getTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);

/** URL-friendly section id: "Fast & secure" → "fast-secure" (used as /websites#fast-secure). */
export const sectionSlug = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Index of the section named in a URL hash, or 0. */
export const sectionFromHash = (t: Topic, hash: string) => {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  return Math.max(0, t.sections.findIndex((s) => sectionSlug(s.label) === id));
};

/** Callout labels for a section's model: highlights/features become the numbered notes. */
export function calloutsFor(s: Section): string[] | null {
  if (s.kind === 'intro' || s.kind === 'highlights') return s.highlights;
  if (s.kind === 'features') return s.feats;
  return null;
}

/** Callouts for a "work" section: its project titles. */
export function workCallouts(t: Topic): string[] {
  return (WORK[t.slug] ?? []).map((w) => w.title);
}
