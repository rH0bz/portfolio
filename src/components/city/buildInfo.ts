/* "How this site is built" panel on the home page (the ? button by the résumé).
   Public on purpose, so keep it to the stack and the approach: no hostnames, routes, env names, keys,
   repo or account details, limits, or how the editor/admin side is reached. */

export const BUILD_STACK: { name: string; role: string }[] = [
  { name: 'Next.js', role: 'App Router, server-rendered pages' },
  { name: 'React', role: 'UI' },
  { name: 'TypeScript', role: 'everything, end to end' },
  { name: 'Three.js', role: '3D rendering' },
  { name: 'React Three Fiber', role: 'Three.js as React components' },
  { name: 'Zod', role: 'content checked at build time' },
  { name: 'Plain CSS', role: 'no UI framework' },
  { name: 'Vercel', role: 'hosting and previews' },
];

export const BUILD_NOTES: { title: string; points: string[] }[] = [
  {
    title: 'The 3D city',
    points: [
      'Every building, the robot and the satellites are modelled in code. No downloaded 3D files.',
      'Scrolling drives a camera "director": each section builds its building as you arrive.',
      'Text and buttons load first. The 3D downloads in the background and its shaders are compiled before the first frame, so it starts without stutter.',
      'Respects your device’s reduced-motion setting: the city holds still and the camera cuts instead of gliding.',
    ],
  },
  {
    title: 'Content',
    points: [
      'All copy lives in version-controlled content files, separate from the code.',
      'A Git-based editor saves changes on a draft branch with its own preview link, so nothing goes live until it is reviewed and merged.',
      'Every content file is checked against a schema at build time: a broken entry fails the build instead of the page.',
    ],
  },
  {
    title: 'The free SEO audit',
    points: [
      'Runs on the server: it fetches the page you enter and checks titles, headings, image alt text, canonical and social tags, structured data, robots.txt and the sitemap.',
      'The speed score comes from Google PageSpeed Insights.',
      'Rate-limited so it stays fair for everyone.',
    ],
  },
  {
    title: 'Privacy',
    points: ['No ads, no tracking scripts and no cookies for visitors.'],
  },
];
