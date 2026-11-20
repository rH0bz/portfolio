/* Text content for the main page (the city). Placeholder copy — edit freely. */

export const HERO = {
  kick: "Hi, I'm Robs — Full stack developer & project lead",
  titleA: 'From blueprint to ',
  titleB: 'launch.',
  text: 'I design and build websites, online stores and custom web apps that help businesses grow. Scroll to watch each project come to life.',
};

/** One card per building, in the same order as PROJECTS (src/components/city/models.tsx). */
export const CARDS = [
  { title: 'Business Websites', href: '/websites', tags: ['WordPress', 'Custom design', 'SEO-ready', 'Easy editing'],
    text: 'Fast, easy-to-edit websites on WordPress — custom designs your team can update without calling a developer.' },
  { title: 'Cloud & Hosting', href: '/cloud', tags: ['AWS', 'Security', 'Backups', 'Uptime'],
    text: 'Reliable hosting, security and automatic backups — so your website stays fast, safe and always online.' },
  { title: 'Custom Web Apps', href: '/web-apps', tags: ['Laravel', 'Automation', 'Dashboards', 'Integrations'],
    text: 'Tailor-made systems that automate your daily work — applicant tracking, dashboards, bookings and more.' },
  { title: 'Marketing Websites', href: '/marketing', tags: ['HubSpot', 'Lead capture', 'CRM', 'Landing pages'],
    text: 'HubSpot websites connected to your CRM — landing pages and forms that turn visitors into leads.' },
  { title: 'Online Stores', href: '/stores', tags: ['Shopify', 'E-commerce', 'Conversion', 'Mobile-first'],
    text: 'Shopify stores designed to sell — beautiful product pages, smooth checkout and easy store management.' },
  { title: 'Interactive Experiences', href: '/interactive', tags: ['React', 'Three.js', 'Animation', 'UX'],
    text: "Memorable, interactive web experiences with 3D and animation — like the one you're scrolling right now." },
];

export const OUTRO = {
  kick: '✓ All projects built',
  title: 'Your project could be next.',
  text: "Have an idea, a website to improve, or a system to build? Let's turn your blueprint into something real.",
};

export const RESUME = {
  name: 'Robin Berido Jr.',
  sub: 'Full Stack Developer & Project Lead · Shore360 Agency',
  about:
    '6+ years building websites and web applications end to end — from custom WordPress themes to Laravel systems and online stores — with a focus on clean, scalable code, SEO best practices and consistent development standards.',
  builds: [
    'Business websites — WordPress (custom block themes, plugins)',
    'Custom web apps — Laravel, PHP, MySQL, APIs',
    'Interactive front-ends — React, JavaScript, Three.js',
    'Online stores & marketing sites — Shopify, HubSpot CMS',
    'Hosting & infrastructure — AWS, deployments, backups',
  ],
  leadership: 'Leads multiple concurrent client projects and mentors developers on the team.',
};
