import type { MetadataRoute } from 'next';
import { getContent } from '@/content/load';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, priority: 1 },
    ...getContent().topics.map((t) => ({ url: `${SITE_URL}/${t.slug}`, lastModified: now, priority: 0.8 })),
  ];
}
