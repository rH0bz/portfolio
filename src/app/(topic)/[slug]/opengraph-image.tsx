import { getContent } from '@/content/load';
import { SHARE_SIZE, shareImage } from '@/lib/shareImage';

export const size = SHARE_SIZE;
export const contentType = 'image/png';
export const alt = 'Robs portfolio topic page';

export function generateStaticParams() {
  return getContent().topics.map((t) => ({ slug: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { site, topics } = getContent();
  const t = topics.find((x) => x.slug === slug) ?? topics[0];
  return shareImage({
    kicker: `${site.name} · ${site.person.jobTitle}`,
    title: t.name,
    footer: `${site.person.name} · portfolio`,
    theme: 'dark',
    accent: t.accent,
  });
}
