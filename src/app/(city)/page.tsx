import { CityExperience, type CityContent } from '@/components/city/CityExperience';
import { getContent } from '@/content/load';
import { SITE_URL } from '@/lib/site';

export default function HomePage() {
  const { site, home, resume, topics, settings } = getContent();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.person.name,
    jobTitle: site.person.jobTitle,
    url: `${SITE_URL}/`,
    email: `mailto:${site.email}`,
    sameAs: [site.linkedin],
    knowsAbout: site.person.knowsAbout,
  };
  // only what the client needs (topics → satellites around each building)
  const content: CityContent = {
    hero: home.hero,
    outro: home.outro,
    robot: home.robot,
    cards: home.cards,
    resume,
    topics: topics.map((t) => ({ slug: t.slug, back: t.back, accent: t.accent, sections: t.sections.map((s) => ({ obj: s.obj, label: s.label })) })),
    auditEnabled: settings.auditEnabled,
    notice: settings.notice,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CityExperience content={content} />
    </>
  );
}
