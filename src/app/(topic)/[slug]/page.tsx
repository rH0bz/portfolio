import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TopicExperience } from '@/components/topic/TopicExperience';
import { getContent } from '@/content/load';
import { SITE_NAME } from '@/lib/site';

// one static page per topic; anything else is a 404
export const dynamicParams = false;
export function generateStaticParams() {
  return getContent().topics.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const t = getContent().topics.find((x) => x.slug === slug);
  if (!t) return {};
  const title = `${t.name} — ${SITE_NAME}`;
  const description = t.sections[0].text;
  return {
    title,
    description,
    alternates: { canonical: `/${t.slug}` },
    openGraph: { type: 'website', siteName: SITE_NAME, title, description, url: `/${t.slug}` },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function TopicPage({ params }: Props) {
  const slug = (await params).slug;
  const { topics, work } = getContent();
  const t = topics.find((x) => x.slug === slug);
  if (!t) notFound();
  const others = topics.filter((o) => o.slug !== t.slug).map((o) => ({ slug: o.slug, name: o.name, accent: o.accent }));
  return (
    <>
      <TopicExperience topic={t} others={others} work={work[t.slug] ?? []} />
      <noscript>
        <p style={{ position: 'relative', zIndex: 9, padding: 24, background: '#fff', color: '#1f3347' }}>
          This page uses JavaScript for its 3D blueprint. <a href="/">Back to the home page</a>.
        </p>
      </noscript>
    </>
  );
}
