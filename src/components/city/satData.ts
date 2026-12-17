import { sectionSlug, type SatTopic } from '@/content/helpers';
import type { ModelKey } from '@/content/schema';
import { BUILDINGS } from './buildings';

/** One small topic-section model next to its building on the city. Derived from the topic content
 *  (content/topics/*.json), so editing a topic's sections updates the city too. */
export interface SatDef {
  idx: number;
  bi: number; // building index (BUILDINGS)
  j: number; // satellite number 0..3 → topic section j + 1
  obj: ModelKey;
  label: string;
  num: string; // "01"
  href: string; // /websites#seo-ready
  accent: number;
  pos: [number, number]; // world [x, z]
}

export function buildSats(topics: SatTopic[]): SatDef[] {
  return BUILDINGS.flatMap((p, bi) => {
    const t = topics.find((x) => x.back === p.id);
    if (!t) return [];
    return t.sections.slice(1, 1 + p.sats.length).map((s, j) => ({
      bi,
      j,
      obj: s.obj,
      label: s.label,
      num: String(j + 1).padStart(2, '0'),
      href: `/${t.slug}#${sectionSlug(s.label)}`,
      accent: parseInt(t.accent.slice(1), 16),
      pos: [p.pos[0] + p.sats[j][0], p.pos[1] + p.sats[j][1]] as [number, number],
    }));
  }).map((d, idx) => ({ ...d, idx }));
}
