import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  BUILDING_IDS, homeSchema, projectSchema, resumeSchema, siteSchema, topicSchema,
  type Card, type Home, type Resume, type Site, type Topic, type WorkItem,
} from './schema';

/* Server-only: reads and validates everything under /content. Pages call getContent() and pass what the
   client needs as props. Any invalid file throws with the file name and the exact problem, which fails
   the build (and shows the error overlay in dev). */

const DIR = path.join(process.cwd(), 'content');

export class ContentError extends Error {}

function read<S extends z.ZodType>(rel: string, schema: S): z.infer<S> {
  const file = path.join(DIR, rel);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new ContentError(`content/${rel}: ${(e as Error).message}`);
  }
  const r = schema.safeParse(fromEditor(raw));
  if (!r.success) throw new ContentError(`Invalid content in content/${rel}:\n${z.prettifyError(r.error)}`);
  return r.data;
}

/** Keystatic's saved shape → ours: blank optional fields ("" / null) are dropped, and topic sections
    stored as { discriminant, value } become { kind, ...value }. Hand-written JSON passes through unchanged. */
function fromEditor(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(fromEditor);
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.discriminant === 'string' && o.value && typeof o.value === 'object' && Object.keys(o).length === 2)
      return { kind: o.discriminant, ...(fromEditor(o.value) as object) };
    return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== '' && x !== null).map(([k, x]) => [k, fromEditor(x)]));
  }
  return v;
}

const files = (sub: string) =>
  fs.readdirSync(path.join(DIR, sub)).filter((f) => f.endsWith('.json')).sort().map((f) => ({ rel: `${sub}/${f}`, slug: f.slice(0, -5) }));

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export interface Content {
  site: Site;
  home: Omit<Home, 'cards'> & { cards: Card[] };
  resume: Resume;
  /** sorted by `order` */
  topics: Topic[];
  /** projects per topic slug, sorted by `order` */
  work: Record<string, WorkItem[]>;
}

function loadAll(): Content {
  const site = read('site.json', siteSchema);
  const home = read('home.json', homeSchema);
  const resume = read('resume.json', resumeSchema);

  const topics: Topic[] = files('topics').map(({ rel, slug }) => {
    if (!SLUG.test(slug)) throw new ContentError(`content/${rel}: file name must be a URL slug like "web-apps.json"`);
    return { slug, ...read(rel, topicSchema) };
  }).sort((a, b) => a.order - b.order);

  // every building needs exactly one topic (its satellites, card link and Back button come from it)
  for (const b of BUILDING_IDS) {
    const n = topics.filter((t) => t.back === b).length;
    if (n !== 1) throw new ContentError(`content/topics: building "${b}" needs exactly one topic with "back": "${b}" (found ${n}).`);
  }

  const work: Record<string, WorkItem[]> = {};
  for (const { rel, slug } of files('projects')) {
    const p = read(rel, projectSchema);
    if (!topics.some((t) => t.slug === p.topic)) throw new ContentError(`content/${rel}: "topic": "${p.topic}" doesn't match any file in content/topics.`);
    for (const s of Object.values(p.shots ?? {})) {
      if (s && !fs.existsSync(path.join(process.cwd(), 'public', s.src)))
        throw new ContentError(`content/${rel}: screenshot "${s.src}" doesn't exist in /public.`);
    }
    (work[p.topic] ??= []).push({ slug, ...p });
  }
  Object.values(work).forEach((l) => l.sort((a, b) => a.order - b.order));

  const cards: Card[] = home.cards.map((c) => ({ ...c, href: `/${topics.find((t) => t.back === c.building)!.slug}` }));
  return { site, home: { ...home, cards }, resume, topics, work };
}

let cache: Content | null = null;
/** All content, validated. Cached in production builds; re-read on every call in dev so edits show up. */
export function getContent(): Content {
  if (process.env.NODE_ENV !== 'production') return loadAll();
  return (cache ??= loadAll());
}
