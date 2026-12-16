import type { Section, Topic, WorkItem } from './schema';

/* Pure helpers shared by server and client (no data, no zod). */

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
export const workCallouts = (items: WorkItem[]) => items.map((w) => w.title);

/** The bits of the other topics a topic page needs for its "other pages" links. */
export type TopicLink = Pick<Topic, 'slug' | 'name' | 'accent'>;

/** What the city needs from each topic to place its satellites. */
export type SatTopic = Pick<Topic, 'slug' | 'back' | 'accent'> & { sections: Pick<Section, 'obj' | 'label'>[] };
