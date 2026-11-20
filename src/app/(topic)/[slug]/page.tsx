import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TopicExperience } from '@/components/topic/TopicExperience';
import { TOPICS, getTopic } from '@/content/topics';
import { SITE_NAME } from '@/lib/site';

// one static page per topic; anything else is a 404
export const dynamicParams = false;
export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTopic((await params).slug);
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
  const t = getTopic((await params).slug);
  if (!t) notFound();
  return (
    <>
      <TopicExperience topic={t} />
      <noscript>
        <p style={{ position: 'relative', zIndex: 9, padding: 24, background: '#fff', color: '#1f3347' }}>
          This page uses JavaScript for its 3D blueprint. <a href="/">Back to the home page</a>.
        </p>
      </noscript>
    </>
  );
}
