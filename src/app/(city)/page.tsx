import { CityExperience } from '@/components/city/CityExperience';
import { SITE_URL } from '@/lib/site';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Robin Berido Jr.',
  jobTitle: 'Full Stack Developer & Project Lead',
  url: `${SITE_URL}/`,
  knowsAbout: ['WordPress', 'Laravel', 'React', 'Next.js', 'Three.js', 'Shopify', 'HubSpot', 'AWS'],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CityExperience />
    </>
  );
}
