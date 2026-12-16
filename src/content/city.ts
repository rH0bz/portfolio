/* Text content for the main page (the city). */

export const HERO = {
  kick: "Hi, I'm Robs — Full Stack & Shopify Developer · Project Lead",
  titleA: 'From blueprint to ',
  titleB: 'launch.',
  text: 'I design and build custom Shopify stores, WordPress and HubSpot websites, Laravel web apps, and SEO-ready digital experiences. Scroll to watch each area come to life.',
};

/** One card per building, in the same order as PROJECTS (src/components/city/models.tsx). */
export const CARDS = [
  { title: 'Business Websites', href: '/websites', tags: ['WordPress', 'Custom Themes', 'Technical SEO', 'Hosting & DNS'],
    text: 'Custom WordPress themes and reusable blocks your team can edit easily—built with clean technical SEO, fast page performance, and a clean hosting and DNS launch.' },
  { title: 'Toolkit', href: '/toolkit', tags: ['Shopify', 'Laravel', 'React', 'Hosting & DNS'],
    text: 'The platforms, frameworks and tools behind every build—from Shopify, WordPress and HubSpot to Laravel, React and the hosting and DNS setup that takes a site live.' },
  { title: 'Custom Web Apps', href: '/web-apps', tags: ['Laravel', 'PHP', 'REST APIs', 'Automation'],
    text: 'Tailor-made web applications and REST APIs built with Laravel and PHP—including applicant tracking systems, analytics dashboards, and workflow automation.' },
  { title: 'Marketing Websites', href: '/marketing', tags: ['HubSpot CMS', 'CRM', 'Landing Pages', 'GA4 & GTM'],
    text: 'HubSpot CMS websites and modular campaign landing pages connected to your CRM, forms, and GA4/GTM tracking to capture and qualify leads.' },
  { title: 'Online Stores', href: '/stores', tags: ['Shopify', 'Liquid', 'Online Store 2.0', 'APIs & Webhooks'],
    text: 'Custom and advanced Shopify builds—Liquid themes, Online Store 2.0 sections, Metafields, AJAX Cart flows, and Admin/Storefront API integrations.' },
  { title: 'Interactive Experiences', href: '/interactive', tags: ['React', 'Next.js', 'Three.js', 'UX & Motion'],
    text: 'Interactive browser experiences and front-end builds powered by React, Next.js, TypeScript, and Three.js—combining smooth motion with responsive UX.' },
];

export const OUTRO = {
  kick: '✓ All areas explored',
  title: 'Your project could be next.',
  text: "Have a store to scale, a website to rebuild, or a custom system to automate? Let's turn your blueprint into something real.",
};

export const RESUME = {
  name: 'Robin B. Berido Jr.',
  sub: 'Full Stack & Shopify Developer · Project Lead · Shore360 Agency',
  about:
    'Full Stack Developer and Project Lead with 6+ years of experience building custom Shopify stores, WordPress and HubSpot CMS websites, and Laravel/React web applications—paired with technical SEO, AEO/GEO, Core Web Vitals optimization, and AI-assisted development workflows.',
  capabilities: [
    { area: 'Shopify & E-Commerce',
      items: 'Custom & advanced themes, Liquid, Online Store 2.0, Metafields, AJAX Cart API, custom apps, Admin & Storefront APIs (REST/GraphQL), webhooks, third-party integrations' },
    { area: 'Web, CMS & Full Stack',
      items: 'WordPress, HubSpot CMS, Laravel, Lumen, PHP, Node.js, React, Next.js, Angular, TypeScript, MySQL, REST APIs, Three.js' },
    { area: 'Hosting, DNS & Launch',
      items: 'Domain and DNS records, SSL, hosting setup and site migrations, deployments (Vercel, AWS EC2)' },
    { area: 'SEO, AEO, GEO & Analytics',
      items: 'Technical SEO audits (crawlability, indexation, schema, canonicals, redirects, sitemaps), AEO/GEO visibility, Core Web Vitals (up to 30–40% speed gains), GA4, GTM, Search Console, A/B testing, heatmaps' },
    { area: 'Leadership & AI Workflows',
      items: 'Led 20+ client projects from requirements to launch, mentored 3–5 developers, and introduced AI-assisted workflows (Claude Code, MCP, AI-built SOPs, coding guardrails, automated code review)' },
  ],
  experience: [
    { role: 'Full Stack Developer & Project Lead', company: 'Shore360 Agency', period: 'Jan 2024 – Present' },
    { role: 'Web Developer / Full Stack Developer', company: 'Clark Outsourcing', period: 'Oct 2022 – Jan 2024' },
    { role: 'Senior Web Developer', company: 'Linkage Web Development', period: 'Jan 2020 – Oct 2022' },
  ],
  education: [
    'BS in Information Systems · City College of Angeles (2015 – 2019)',
    'Certification: Angular Full Application Development (Apr 2023)',
  ],
};
