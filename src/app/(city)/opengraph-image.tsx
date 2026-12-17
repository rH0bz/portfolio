import { getContent } from '@/content/load';
import { SHARE_SIZE, shareImage } from '@/lib/shareImage';

export const size = SHARE_SIZE;
export const contentType = 'image/png';
export const alt = 'Robs portfolio — from blueprint to launch';

export default function Image() {
  const { site, home } = getContent();
  return shareImage({
    kicker: site.person.jobTitle,
    title: home.hero.titleA,
    highlight: home.hero.titleB,
    footer: `${site.person.name} · ${site.name} portfolio`,
    theme: 'light',
    accent: '#2f6bff',
  });
}
