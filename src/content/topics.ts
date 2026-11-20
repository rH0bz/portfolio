/* Content for the six topic pages (one blueprint "street" per topic). Placeholder copy.
   Titles may contain <em>…</em> to highlight words. `obj` picks the 3D model (see src/components/topic/models.tsx).
   To add a page: add an entry here — the route, sitemap and city links pick it up automatically. */

export type ModelKey =
  | 'browser' | 'blocks' | 'seo' | 'shield' | 'rocket' | 'cloud' | 'gauge' | 'database' | 'gears' | 'board'
  | 'integrations' | 'kanban' | 'envelope' | 'funnel' | 'contacts' | 'bars' | 'storefront' | 'phone' | 'cart'
  | 'coins' | 'packages' | 'molecule' | 'cubes' | 'bounce' | 'cursor' | 'machine';

type Base = { obj: ModelKey; label: string; kick: string; title: string; text: string };
export type Section =
  | (Base & { kind: 'intro'; stats: [string, string][] })
  | (Base & { kind: 'features'; feats: [string, string, string][] })
  | (Base & { kind: 'image'; caption: string })
  | (Base & { kind: 'stats'; stats: [string, string][]; quote: [string, string, string] })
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
  sections: Section[];
}

export const TOPICS: Topic[] = [
  {
    slug: 'websites', hi: '#9fd0ff', back: 'wp', name: 'Business Websites', accent: '#2f6bff', soft: '#e4ecff', mock: 'site',
    sections: [
      { obj: 'browser', label: 'Overview', kind: 'intro', kick: 'Business Websites',
        title: 'Websites your team can <em>actually manage.</em>',
        text: 'Custom WordPress websites designed around your brand — fast, secure and easy to update without calling a developer.',
        stats: [['50+', 'websites launched'], ['95+', 'performance score'], ['2–6 wks', 'typical timeline']] },
      { obj: 'blocks', label: 'Easy editing', kind: 'features', kick: '01 · Easy editing',
        title: 'Build pages like <em>stacking blocks.</em>',
        text: 'Your site comes with ready-made sections designed for your brand, so new pages take minutes, not weeks.',
        feats: [['🧩', 'Reusable blocks', 'Drop pre-designed sections into any page.'], ['✏️', 'Edit visually', 'Change text and images right on the page.'], ['🗂️', 'Organized', 'Services, posts and team in one place.']] },
      { obj: 'seo', label: 'SEO-ready', kind: 'image', kick: '02 · SEO-ready',
        title: 'Found on Google <em>from day one.</em>',
        text: 'Clean structure, fast pages and proper metadata are built in — so search engines understand your business.',
        caption: 'Example: service page with built-in SEO structure (placeholder screenshot)' },
      { obj: 'shield', label: 'Fast & secure', kind: 'stats', kick: '03 · Fast & secure',
        title: 'Fast pages. <em>Peace of mind.</em>',
        text: 'Optimized images, caching and security hardening come standard on every build.',
        stats: [['<2s', 'load time'], ['A+', 'security grade'], ['99.9%', 'uptime']],
        quote: ['Our new site is faster and we finally update it ourselves. Huge time saver.', 'Client name', 'Company · placeholder'] },
      { obj: 'rocket', label: 'Launch', kind: 'cta', kick: '04 · Launch',
        title: 'Ready to launch your <em>new website?</em>',
        text: "Tell me about your business and goals — I'll map out pages, features and a timeline within 48 hours." },
    ],
  },
  {
    slug: 'cloud', hi: '#8fe6ff', back: 'cloud', name: 'Cloud & Hosting', accent: '#1f9cf0', soft: '#dff1ff', mock: 'dashboard',
    sections: [
      { obj: 'cloud', label: 'Overview', kind: 'intro', kick: 'Cloud & Hosting',
        title: 'Hosting that keeps you <em>always online.</em>',
        text: 'Reliable cloud servers on AWS, set up, secured and monitored — so your website and apps simply work.',
        stats: [['99.9%', 'uptime target'], ['24/7', 'monitoring'], ['Daily', 'backups']] },
      { obj: 'gauge', label: 'Performance', kind: 'features', kick: '01 · Performance',
        title: 'Speed that <em>stays fast.</em>',
        text: 'Servers sized for your traffic, with caching and a CDN so visitors get quick pages anywhere.',
        feats: [['⚡', 'Caching', 'Pages served in milliseconds.'], ['🌏', 'Global CDN', 'Fast for visitors everywhere.'], ['📈', 'Scales up', 'Handles busy days with ease.']] },
      { obj: 'shield', label: 'Security', kind: 'image', kick: '02 · Security',
        title: 'Locked down <em>by default.</em>',
        text: 'Firewalls, SSL, secure SFTP access and regular updates protect your data and your customers.',
        caption: 'Example: security & access overview dashboard (placeholder)' },
      { obj: 'database', label: 'Backups', kind: 'stats', kick: '03 · Backups',
        title: 'Your data, <em>always recoverable.</em>',
        text: 'Automatic daily backups stored off-site, with tested restores — not just hope.',
        stats: [['30 days', 'backup history'], ['<1 hr', 'restore time'], ['3', 'off-site copies']],
        quote: ['When something broke, our site was restored before most staff even noticed.', 'Client name', 'Company · placeholder'] },
      { obj: 'board', label: 'Get started', kind: 'cta', kick: '04 · Get started',
        title: "Let's move you to <em>worry-free hosting.</em>",
        text: "I'll review your current setup and propose a plan — migration included, with zero downtime." },
    ],
  },
  {
    slug: 'web-apps', hi: '#ffa79c', back: 'laravel', name: 'Custom Web Apps', accent: '#ff4b3e', soft: '#ffe5e2', mock: 'dashboard',
    sections: [
      { obj: 'machine', label: 'Overview', kind: 'intro', kick: 'Custom Web Apps',
        title: 'Software that fits <em>how you work.</em>',
        text: 'Tailor-made web apps built with Laravel — replacing spreadsheets and manual steps with one simple system.',
        stats: [['10+', 'systems built'], ['60%', 'less manual work'], ['100%', 'yours to own']] },
      { obj: 'gears', label: 'Automation', kind: 'features', kick: '01 · Automation',
        title: 'Let the system do <em>the busy work.</em>',
        text: 'Automate approvals, emails, reminders and reports so your team can focus on what matters.',
        feats: [['⚙️', 'Workflows', 'Steps run automatically.'], ['🔔', 'Notifications', 'The right people, at the right time.'], ['🧾', 'Reports', 'Generated on schedule.']] },
      { obj: 'board', label: 'Dashboards', kind: 'image', kick: '02 · Dashboards',
        title: 'See everything <em>at a glance.</em>',
        text: 'Live dashboards show your numbers, pipelines and tasks in one clear view.',
        caption: 'Example: operations dashboard (placeholder screenshot)' },
      { obj: 'kanban', label: 'Tracking', kind: 'stats', kick: '03 · Tracking',
        title: 'From applicants to orders — <em>tracked.</em>',
        text: 'Pipelines and boards that move work forward, like the applicant tracking system built for an HR team.',
        stats: [['3×', 'faster processing'], ['0', 'lost records'], ['1', 'source of truth']],
        quote: ['We replaced five spreadsheets with one system our whole team loves.', 'Client name', 'Company · placeholder'] },
      { obj: 'integrations', label: 'Integrations', kind: 'cta', kick: '04 · Integrations',
        title: 'Connected to the tools <em>you already use.</em>',
        text: "Email, payments, CRMs and APIs — your app talks to your stack. Let's plan yours." },
    ],
  },
  {
    slug: 'marketing', hi: '#ffbf94', back: 'hubspot', name: 'Marketing Websites', accent: '#ff7a45', soft: '#ffeadf', mock: 'site',
    sections: [
      { obj: 'board', label: 'Overview', kind: 'intro', kick: 'Marketing Websites',
        title: 'Websites that <em>bring in leads.</em>',
        text: 'HubSpot websites connected to your CRM — every page built to turn visitors into conversations.',
        stats: [['2×', 'more leads (avg.)'], ['1', 'connected CRM'], ['∞', 'landing pages']] },
      { obj: 'browser', label: 'Landing pages', kind: 'features', kick: '01 · Landing pages',
        title: 'Launch campaigns <em>in minutes.</em>',
        text: 'Flexible modules let your marketing team build and test new pages without waiting on developers.',
        feats: [['🧱', 'Drag & drop', 'Custom modules for your brand.'], ['🧪', 'A/B testing', 'Find what converts best.'], ['📱', 'Mobile-first', 'Great on every screen.']] },
      { obj: 'funnel', label: 'Lead capture', kind: 'image', kick: '02 · Lead capture',
        title: 'Turn visitors <em>into leads.</em>',
        text: 'Smart forms, chat and CTAs capture interest and send every lead straight into your CRM.',
        caption: 'Example: campaign landing page with lead form (placeholder)' },
      { obj: 'contacts', label: 'CRM', kind: 'stats', kick: '03 · CRM',
        title: 'Every lead, <em>in one place.</em>',
        text: 'Contacts, deals and follow-ups stay organized so your sales team never misses an opportunity.',
        stats: [['100%', 'leads captured'], ['<5 min', 'response time'], ['1', 'shared view']],
        quote: ['Leads now arrive in our CRM tagged and ready — our sales team loves it.', 'Client name', 'Company · placeholder'] },
      { obj: 'bars', label: 'Results', kind: 'cta', kick: '04 · Results',
        title: 'Ready to grow <em>your pipeline?</em>',
        text: "Let's build a site that markets for you around the clock." },
    ],
  },
  {
    slug: 'stores', hi: '#86e8b3', back: 'shopify', name: 'Online Stores', accent: '#2fbf71', soft: '#dff6e9', mock: 'shop',
    sections: [
      { obj: 'storefront', label: 'Overview', kind: 'intro', kick: 'Online Stores',
        title: 'Online stores <em>built to sell.</em>',
        text: 'Shopify stores designed around your products — beautiful, fast and easy to manage every day.',
        stats: [['20+', 'stores launched'], ['+35%', 'conversion lift'], ['24/7', 'selling']] },
      { obj: 'phone', label: 'Product pages', kind: 'features', kick: '01 · Product pages',
        title: 'Products that <em>look irresistible.</em>',
        text: 'Big images, clear details and reviews that help shoppers decide — especially on mobile.',
        feats: [['🖼️', 'Rich media', 'Photos, video and zoom.'], ['⭐', 'Reviews', 'Social proof built in.'], ['📱', 'Mobile-first', 'Most sales happen on phones.']] },
      { obj: 'cart', label: 'Checkout', kind: 'image', kick: '02 · Checkout',
        title: 'A checkout <em>without friction.</em>',
        text: 'Fewer steps, saved details and smart upsells mean fewer abandoned carts.',
        caption: 'Example: product grid & cart experience (placeholder screenshot)' },
      { obj: 'coins', label: 'Payments', kind: 'stats', kick: '03 · Payments',
        title: 'Get paid <em>every way.</em>',
        text: 'Cards, wallets and local payment options — secure and set up correctly from day one.',
        stats: [['10+', 'payment options'], ['PCI', 'compliant'], ['0', 'setup headaches']],
        quote: ['Sales went up the first month after launch. The store just works.', 'Client name', 'Company · placeholder'] },
      { obj: 'packages', label: 'Shipping', kind: 'cta', kick: '04 · Shipping',
        title: "Let's get your products <em>shipping.</em>",
        text: 'From catalogue setup to shipping rules, I handle the details so you can launch with confidence.' },
    ],
  },
  {
    slug: 'interactive', hi: '#c3b9ff', back: 'react', name: 'Interactive Experiences', accent: '#6a5cff', soft: '#ebe8ff', mock: 'site',
    sections: [
      { obj: 'molecule', label: 'Overview', kind: 'intro', kick: 'Interactive Experiences',
        title: 'Web experiences <em>people remember.</em>',
        text: "Interactive 3D, animation and thoughtful UX built with React and Three.js — like the page you're on now.",
        stats: [['3D', 'in the browser'], ['60fps', 'smooth motion'], ['100%', 'custom']] },
      { obj: 'cubes', label: '3D', kind: 'features', kick: '01 · 3D',
        title: 'Real-time 3D, <em>right in the browser.</em>',
        text: 'Product viewers, interactive scenes and storytelling — no app download needed.',
        feats: [['🧊', 'Product 3D', 'Spin and explore products.'], ['🎬', 'Storytelling', 'Scroll-driven scenes.'], ['🕹️', 'Playful', 'Interactions that delight.']] },
      { obj: 'bounce', label: 'Animation', kind: 'image', kick: '02 · Animation',
        title: 'Motion with <em>meaning.</em>',
        text: 'Smooth, purposeful animation guides attention and makes interfaces feel alive.',
        caption: 'Example: animated product launch page (placeholder)' },
      { obj: 'cursor', label: 'UX', kind: 'stats', kick: '03 · UX',
        title: 'Designed for <em>real people.</em>',
        text: 'Fast, accessible and easy to use on every device — wow factor without the frustration.',
        stats: [['A11y', 'accessible'], ['<3s', 'interactive'], ['All', 'devices']],
        quote: ['Our launch page got shared everywhere. People spent minutes playing with it.', 'Client name', 'Company · placeholder'] },
      { obj: 'rocket', label: 'Launch', kind: 'cta', kick: '04 · Launch',
        title: "Let's create something <em>unforgettable.</em>",
        text: "Have a launch, product or story that deserves more than a standard page? Let's talk." },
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

/** Callout labels for a section's model: stats/features become the numbered notes. */
export function calloutsFor(s: Section): string[] | null {
  if (s.kind === 'intro' || s.kind === 'stats') return s.stats.map(([v, l]) => `${v} ${l}`);
  if (s.kind === 'features') return s.feats.map(([, a]) => a);
  return null;
}
