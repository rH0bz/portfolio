import { collection, config, fields, singleton } from '@keystatic/core';
import { ART_KINDS, BUILDING_IDS, MOCKS, MODEL_KEYS, SECTION_KINDS } from './src/content/constants';

/* Keystatic — the content editor at /keystatic. It edits the same JSON files under /content that the site
   reads. The build still validates everything with zod (src/content/schema.ts), so the rules here are a
   friendly first check, not the last word.

   Storage:
   - local (default in dev): saves straight to the files on this computer.
   - github (production, or NEXT_PUBLIC_KEYSTATIC_STORAGE=github): editors sign in with GitHub, edits go to a
     `content/…` branch, Vercel builds a preview of it, and the owner merges it to main to publish.

   Changes (including Settings) go live with the next build, about a minute after merging to main.

   Keystatic drops any field not defined here when it saves, so every field in the JSON must exist below. */

const useGithub =
  process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';

const opts = <T extends readonly string[]>(values: T, labels: Record<string, string> = {}) =>
  values.map((v) => ({ label: labels[v] ?? v, value: v }));

const req = { isRequired: true } as const;
const text = (label: string, o: { max?: number; multiline?: boolean; description?: string } = {}) =>
  fields.text({ label, multiline: o.multiline, description: o.description, validation: { isRequired: true, length: { max: o.max } } });
const optText = (label: string, o: { multiline?: boolean; description?: string } = {}) =>
  fields.text({ label, multiline: o.multiline, description: o.description });
const LINK = { regex: /^$|^(\/|https?:\/\/|mailto:)/, message: 'Start with /, http(s):// or mailto:' };
const link = (label: string, description?: string) => fields.text({ label, description, validation: { pattern: LINK } });
const list = (label: string, max: number, itemLabel = 'Item', description?: string) =>
  fields.array(fields.text({ label: itemLabel, validation: req }), {
    label,
    description,
    itemLabel: (p) => p.value || itemLabel,
    validation: { length: { min: 1, max } },
  });
const hex = (label: string) =>
  fields.text({ label, validation: { isRequired: true, pattern: { regex: /^#[0-9a-fA-F]{6}$/, message: 'A colour like #2f6bff' } } });

/** A project screenshot: saved to public/img/projects/<project>/…, stored as /img/projects/<project>/…. */
const shot = (label: string) =>
  fields.object(
    {
      image: fields.image({
        label: 'Image',
        description: 'PNG, JPG, WebP or AVIF. Desktop around 1600×1000, mobile around 780×1600. Keep it under ~500 KB.',
        directory: 'public/img/projects',
        publicPath: '/img/projects/',
      }),
      alt: fields.text({ label: 'Alt text', description: 'Required with an image: what the screenshot shows, e.g. "Acme homepage with product grid".', validation: { length: { max: 150 } } }),
    },
    { label },
  );

const BUILDING_LABELS = { wp: 'WordPress', toolkit: 'Toolkit', laravel: 'Laravel', hubspot: 'HubSpot', shopify: 'Shopify', react: 'React / 3D' };
const building = (label: string, description?: string) =>
  fields.select({ label, description, options: opts(BUILDING_IDS, BUILDING_LABELS), defaultValue: 'wp' });

// ---------- topic sections ----------
// Stored as { "discriminant": kind, "value": {...} } — load.ts turns that back into { kind, ... }.
const sectionBase = {
  label: text('Menu label', { max: 24, description: 'Short — shown in the section menu and used in the URL (#label).' }),
  obj: fields.select({ label: '3D object', options: opts(MODEL_KEYS), defaultValue: 'browser' }),
  kick: text('Kicker', { description: 'Small line above the title, e.g. "01 · Platforms".' }),
  title: text('Title', { description: 'Wrap words in <em>…</em> to highlight them.' }),
  text: text('Text', { multiline: true }),
};
const sectionField = fields.conditional(
  fields.select({
    label: 'Section kind',
    options: opts(SECTION_KINDS, {
      intro: 'Intro (must be first)', features: 'Features', image: 'Image', highlights: 'Highlights',
      work: 'Project cards', cta: 'Call to action (must be last)',
    }),
    defaultValue: 'features',
  }),
  {
    intro: fields.object({ ...sectionBase, highlights: list('Highlights', 4, 'Highlight') }),
    features: fields.object({ ...sectionBase, feats: list('Features', 4, 'Feature') }),
    image: fields.object({ ...sectionBase, caption: text('Caption') }),
    highlights: fields.object({ ...sectionBase, highlights: list('Highlights', 4, 'Highlight') }),
    work: fields.object(sectionBase),
    cta: fields.object(sectionBase),
  },
);

export default config({
  storage: useGithub
    ? { kind: 'github', repo: { owner: 'rH0bz', name: 'portfolio' }, branchPrefix: 'content/' }
    : { kind: 'local' },
  ui: {
    brand: { name: 'Portfolio content' },
    navigation: { Pages: ['home', 'topics', 'projects'], Profile: ['site', 'resume'], Controls: ['settings'] },
  },
  singletons: {
    settings: singleton({
      label: 'Settings',
      path: 'content/settings',
      format: { data: 'json' },
      schema: {
        auditEnabled: fields.checkbox({
          label: 'Free SEO audit on',
          description: 'Untick to hide the "Free SEO audit" button and switch the audit off.',
          defaultValue: true,
        }),
        speedTestEnabled: fields.checkbox({
          label: 'Google speed test on',
          description: 'Untick if the PageSpeed quota runs out: the audit then runs only the SEO checks.',
          defaultValue: true,
        }),
        trendEnabled: fields.checkbox({
          label: 'Real-user trend on',
          description: 'Weekly Core Web Vitals from real Chrome visitors (Google CrUX, free). Untick to leave it out of the audit.',
          defaultValue: true,
        }),
        auditLimit: fields.integer({
          label: 'Audits per visitor (per 10 minutes)',
          defaultValue: 8,
          validation: { isRequired: true, min: 1, max: 50 },
        }),
        hideSampleProjects: fields.checkbox({
          label: 'Hide sample projects',
          description: 'Leaves out every project ticked "Sample project". A topic with none left shows no project cards.',
        }),
        notice: fields.text({
          label: 'Notice',
          description: 'Short line above the home page headline, e.g. "Booked until March — taking enquiries for April." Leave blank to hide.',
          validation: { length: { max: 140 } },
        }),
      },
    }),
    site: singleton({
      label: 'Site & SEO',
      path: 'content/site',
      format: { data: 'json' },
      schema: {
        name: text('Site name'),
        title: text('Browser title'),
        description: text('SEO description', { max: 300, multiline: true, description: 'Search results show about 155 characters.' }),
        email: fields.text({ label: 'Contact email', validation: { isRequired: true, pattern: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'An email address' } } }),
        linkedin: fields.text({ label: 'LinkedIn URL', validation: { isRequired: true, pattern: { regex: /^https:\/\//, message: 'A full https:// link' } } }),
        person: fields.object({
          name: text('Name'),
          jobTitle: text('Job title'),
          knowsAbout: list('Knows about (for search engines)', 20, 'Skill'),
        }, { label: 'Person (search engine data)' }),
      },
    }),
    home: singleton({
      label: 'Home (city)',
      path: 'content/home',
      format: { data: 'json' },
      schema: {
        hero: fields.object({
          kick: text('Kicker'),
          titleA: text('Headline, first part'),
          titleB: text('Headline, highlighted end'),
          text: text('Text', { multiline: true }),
        }, { label: 'Hero' }),
        cards: fields.array(
          fields.object({
            building: building('Building'),
            title: text('Title', { max: 40 }),
            text: text('Text', { multiline: true }),
            tags: list('Tags', 6, 'Tag'),
          }),
          {
            label: 'Building cards',
            description: 'Exactly one card per building (6). The card links to that building’s topic page.',
            itemLabel: (p) => p.fields.title.value || 'Card',
            validation: { length: { min: BUILDING_IDS.length, max: BUILDING_IDS.length } },
          },
        ),
        outro: fields.object({
          kick: text('Kicker'),
          title: text('Title'),
          text: text('Text', { multiline: true }),
        }, { label: 'Outro' }),
        robot: fields.object({
          says: list('Robot lines', 20, 'Line'),
          fly: text('Free-fly hint'),
        }, { label: 'Robot' }),
      },
    }),
    resume: singleton({
      label: 'Résumé',
      path: 'content/resume',
      format: { data: 'json' },
      schema: {
        name: text('Name'),
        sub: text('Subtitle'),
        about: text('About', { multiline: true }),
        capabilities: fields.array(
          fields.object({ area: text('Area'), items: text('Items', { multiline: true }) }),
          { label: 'Capabilities', itemLabel: (p) => p.fields.area.value || 'Capability', validation: { length: { min: 1 } } },
        ),
        experience: fields.array(
          fields.object({ role: text('Role'), company: text('Company'), period: text('Period') }),
          { label: 'Experience', itemLabel: (p) => `${p.fields.role.value} · ${p.fields.company.value}`, validation: { length: { min: 1 } } },
        ),
        education: list('Education', 10, 'Entry'),
      },
    }),
  },
  collections: {
    topics: collection({
      label: 'Topic pages',
      path: 'content/topics/*',
      slugField: 'name',
      format: { data: 'json' },
      columns: ['name', 'order'],
      schema: {
        name: fields.slug({
          name: { label: 'Name', validation: { isRequired: true, length: { max: 40 } } },
          slug: { label: 'URL', description: 'The page address (/web-apps). Changing it changes the link.' },
        }),
        order: fields.integer({ label: 'Order', validation: { isRequired: true } }),
        back: building('Building', 'Which city building this page belongs to. Each building has exactly one topic.'),
        accent: hex('Accent colour'),
        hi: hex('Highlight colour'),
        soft: hex('Soft background colour'),
        mock: fields.select({ label: 'Illustration style', options: opts(MOCKS), defaultValue: 'site' }),
        subject: text('"Start a project" email subject'),
        sections: fields.array(sectionField, {
          label: 'Sections',
          description: '2–8 sections. The first must be Intro and the last Call to action.',
          itemLabel: (p) => `${p.discriminant} · ${(p.value.fields.label.value as string) || ''}`,
          validation: { length: { min: 2, max: 8 } },
        }),
      },
    }),
    projects: collection({
      label: 'Projects',
      path: 'content/projects/*',
      slugField: 'title',
      format: { data: 'json' },
      columns: ['title', 'topic', 'order'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', validation: { isRequired: true, length: { max: 60 } } },
          slug: { label: 'File name' },
        }),
        topic: fields.text({ label: 'Topic page', description: 'Topic URL this project shows on, e.g. web-apps.', validation: req }),
        order: fields.integer({ label: 'Order', validation: { isRequired: true } }),
        sample: fields.checkbox({ label: 'Sample project', description: 'Shows a "Sample" label. Untick once it is a real project.' }),
        platform: text('Platform', { max: 20 }),
        type: text('Type', { max: 30 }),
        year: fields.text({ label: 'Year', validation: { pattern: { regex: /^$|^\d{4}$/, message: 'A year like 2026' } } }),
        client: optText('Client'),
        summary: text('Summary (card)', { max: 160, multiline: true }),
        description: optText('Description (popup)', { multiline: true }),
        skills: list('Skills', 8, 'Skill'),
        stack: list('Stack', 8, 'Tool'),
        live: link('Live site link'),
        caseStudy: link('Case study link'),
        art: fields.select({ label: 'Generated preview style', options: opts(ART_KINDS), defaultValue: 'site' }),
        dark: fields.checkbox({ label: 'Dark preview' }),
        shots: fields.object(
          { home: shot('Home page (desktop)'), inner: shot('Inner page (desktop)'), mobile: shot('Mobile') },
          { label: 'Screenshots', description: 'Real screenshots replace the generated preview, one view at a time. Empty views keep the generated art.' },
        ),
      },
    }),
  },
});
