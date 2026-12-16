/* Option lists shared by the zod schemas (schema.ts) and the Keystatic editor (keystatic.config.ts).
   Kept free of zod so the editor bundle stays small. */

export const MODEL_KEYS = [
  'browser', 'blocks', 'seo', 'shield', 'rocket', 'cloud', 'gauge', 'database', 'gears', 'board',
  'integrations', 'kanban', 'envelope', 'funnel', 'contacts', 'bars', 'storefront', 'phone', 'cart',
  'coins', 'packages', 'molecule', 'cubes', 'bounce', 'cursor', 'machine',
] as const;
export const ART_KINDS = ['site', 'landing', 'dashboard', 'kanban', 'table', 'shop', 'api', 'cubes'] as const;
/** the six buildings on the city (their 3D models live in src/components/city/models.tsx) */
export const BUILDING_IDS = ['wp', 'toolkit', 'laravel', 'hubspot', 'shopify', 'react'] as const;
export const SECTION_KINDS = ['intro', 'features', 'image', 'highlights', 'work', 'cta'] as const;
export const MOCKS = ['site', 'dashboard', 'shop'] as const;

export type ModelKey = (typeof MODEL_KEYS)[number];
export type ArtKind = (typeof ART_KINDS)[number];
export type BuildingId = (typeof BUILDING_IDS)[number];
