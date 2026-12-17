import { z } from 'zod';

/* Schemas for the editable content in /content (JSON). The build validates every file against these
   (src/content/load.ts) — invalid content fails the build instead of breaking the live site.
   Types are derived from the schemas; client components must import them with `import type`. */

import { ART_KINDS, BUILDING_IDS, MOCKS, MODEL_KEYS } from './constants';
export { ART_KINDS, BUILDING_IDS, MODEL_KEYS, type ArtKind, type BuildingId, type ModelKey } from './constants';

const text = z.string().trim().min(1, 'must not be empty');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a colour like #2f6bff');
const link = z.string().regex(/^(\/|https?:\/\/|mailto:)/, 'must start with /, http(s):// or mailto:');
const list = (min = 1, max = 12) => z.array(text).min(min).max(max);

// ---------- site & home ----------
export const siteSchema = z.strictObject({
  name: text,
  title: text,
  description: text.max(300),
  email: z.email(),
  linkedin: z.url(),
  person: z.strictObject({ name: text, jobTitle: text, knowsAbout: list(1, 20) }),
});

export const homeSchema = z.strictObject({
  hero: z.strictObject({ kick: text, titleA: text, titleB: text, text }),
  cards: z.array(z.strictObject({ building: z.enum(BUILDING_IDS), title: text.max(40), text, tags: list(1, 6) }))
    .length(BUILDING_IDS.length, `needs exactly ${BUILDING_IDS.length} cards, one per building`)
    .refine((c) => new Set(c.map((x) => x.building)).size === c.length, 'each building may have only one card'),
  outro: z.strictObject({ kick: text, title: text, text }),
  robot: z.strictObject({ says: list(1, 20), fly: text }),
});

export const resumeSchema = z.strictObject({
  name: text,
  sub: text,
  about: text,
  capabilities: z.array(z.strictObject({ area: text, items: text })).min(1),
  experience: z.array(z.strictObject({ role: text, company: text, period: text })).min(1),
  education: list(1, 10),
});

// ---------- topics ----------
const base = { obj: z.enum(MODEL_KEYS), label: text.max(24), kick: text, title: text, text };
export const sectionSchema = z.discriminatedUnion('kind', [
  z.strictObject({ ...base, kind: z.literal('intro'), highlights: list(1, 4) }),
  z.strictObject({ ...base, kind: z.literal('features'), feats: list(1, 4) }),
  z.strictObject({ ...base, kind: z.literal('image'), caption: text }),
  z.strictObject({ ...base, kind: z.literal('highlights'), highlights: list(1, 4) }),
  /** project cards from content/projects (projects whose `topic` is this topic) */
  z.strictObject({ ...base, kind: z.literal('work') }),
  z.strictObject({ ...base, kind: z.literal('cta') }),
]);

export const topicSchema = z.strictObject({
  order: z.number().int(),
  /** which city building this topic belongs to (Back → /#building) */
  back: z.enum(BUILDING_IDS),
  name: text.max(40),
  accent: hex,
  hi: hex,
  soft: hex,
  mock: z.enum(MOCKS),
  /** subject line of the "Start a project" email */
  subject: text,
  sections: z.array(sectionSchema).min(2).max(8)
    .refine((s) => s[0].kind === 'intro', 'the first section must be kind "intro"')
    .refine((s) => s[s.length - 1].kind === 'cta', 'the last section must be kind "cta"')
    .refine((s) => new Set(s.map((x) => x.label.toLowerCase())).size === s.length, 'section labels must be unique (they are used in URLs)'),
});

// ---------- settings (switches edited in Keystatic → Settings; a change goes live with the next build) ----------
export const settingsSchema = z.strictObject({
  /** the "Free SEO audit" button and /api/audit */
  auditEnabled: z.boolean(),
  /** Google PageSpeed part of the audit (the own SEO checks still run when off) */
  speedTestEnabled: z.boolean(),
  /** real-user Core Web Vitals trend (Chrome UX Report History API, free) in the audit */
  trendEnabled: z.boolean().default(true),
  /** audits per visitor per 10 minutes */
  auditLimit: z.number().int().min(1).max(50),
  /** leave out projects marked `sample` everywhere */
  hideSampleProjects: z.boolean(),
  /** short notice above the home page headline; hidden when blank */
  notice: text.max(140).optional(),
});

// ---------- projects ----------
/** One screenshot, uploaded in Keystatic to public/img/projects/<project>/… and served from /img/projects/….
    An empty slot is saved as {} (blank fields are dropped on load) and becomes undefined. */
const shot = z
  .strictObject({
    image: z.string().regex(/^\/img\/projects\/[\w./-]+\.(png|jpe?g|webp|avif)$/i, 'must be a png/jpg/webp/avif under /img/projects/').optional(),
    alt: text.max(150).optional(),
  })
  .refine((s) => !s.image || s.alt, { message: 'alt text is required when a screenshot is uploaded', path: ['alt'] })
  .transform((s) => (s.image ? { src: s.image, alt: s.alt! } : undefined));

export const projectSchema = z.strictObject({
  /** slug of the topic page this project appears on */
  topic: text,
  order: z.number().int(),
  title: text.max(60),
  platform: text.max(20),
  type: text.max(30),
  year: z.string().regex(/^\d{4}$/, 'must be a year like 2026').optional(),
  client: text.optional(),
  summary: text.max(160),
  description: text.optional(),
  skills: list(1, 8),
  stack: list(1, 8),
  live: link.optional(),
  caseStudy: link.optional(),
  art: z.enum(ART_KINDS),
  dark: z.boolean().optional(),
  /** real screenshots per view; a missing view falls back to the generated art */
  shots: z.strictObject({ home: shot.optional(), inner: shot.optional(), mobile: shot.optional() }).optional(),
  /** sample data — shown with a "Sample" label until replaced by a real project */
  sample: z.boolean().optional(),
});

export type Site = z.infer<typeof siteSchema>;
export type Home = z.infer<typeof homeSchema>;
export type Resume = z.infer<typeof resumeSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Topic = z.infer<typeof topicSchema> & { slug: string };
export type WorkItem = z.infer<typeof projectSchema> & { slug: string };
export type Card = Home['cards'][number] & { href: string };
