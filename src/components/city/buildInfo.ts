/* "How this site is built" panel on the home page (the ? button by the résumé).
   Public on purpose, so keep it to the stack and the approach: no hostnames, routes, env names, keys,
   repo or account details, limits, or how the editor/admin side is reached.
   Every claim here is true of the code: change it when the code changes. */

export const BUILD_FACTS: { value: string; label: string }[] = [
  { value: '5,900+', label: 'lines of hand-written TypeScript & CSS' },
  { value: '0', label: '3D model files: every object is built in code' },
  { value: '7', label: '3D scenes: the city plus a street per topic' },
  { value: '~180 KB', label: 'JavaScript before the 3D starts loading' },
];

export const BUILD_STACK: { name: string; role: string }[] = [
  { name: 'Next.js', role: 'App Router, server-rendered pages' },
  { name: 'React 19', role: 'UI and the scene graph' },
  { name: 'TypeScript', role: 'everything, strict' },
  { name: 'Three.js', role: 'WebGL rendering' },
  { name: 'React Three Fiber', role: 'Three.js as React components' },
  { name: 'Zod', role: 'content schemas, checked at build' },
  { name: 'Plain CSS', role: 'no UI framework' },
  { name: 'Vercel', role: 'hosting and preview deploys' },
];

export const BUILD_TECH: { title: string; tag: string; body: string }[] = [
  {
    title: 'Blueprint → clay printing',
    tag: 'clipping planes',
    body: 'Each building carries two clipping planes that rise together: one reveals the solid clay below the build line, the other trims the blue wireframe above it. That is the "3D printing" you see as you scroll.',
  },
  {
    title: 'Modelled in code',
    tag: 'procedural geometry',
    body: 'Rounded boxes, bevelled extruded gears, cylinders, tori and cones, assembled into parts. Rounded boxes remember their plain box shape, so the blueprint edges stay clean instead of tracing every bevel.',
  },
  {
    title: 'One draw call for 1,400 particles',
    tag: 'instancing',
    body: 'The voxel bursts are a single instanced mesh used as a ring-buffer pool: particles are recycled, so nothing is allocated while the animation runs.',
  },
  {
    title: 'A scroll-driven camera director',
    tag: 'animation',
    body: 'Each section is split into approach, build and live phases. Camera position and aim are eased with frame-rate independent smoothing, and a jump to a far building fades and cuts instead of flying through the city.',
  },
  {
    title: 'No first-frame stutter',
    tag: 'shader prewarm',
    body: 'The render loop is held back while every shader compiles in parallel on the GPU driver, so the first frame you see is already smooth.',
  },
  {
    title: 'Text first, 3D in the background',
    tag: 'code splitting',
    body: 'Three.js is kept out of the first download: a rule in the codebase says page UI never imports it. The 3D chunk starts downloading straight away but only mounts once the page is usable.',
  },
  {
    title: 'Light and shadow',
    tag: 'rendering',
    body: 'Image-based lighting from a generated studio environment, a 2048px soft shadow map and neutral tone mapping, for the soft clay look.',
  },
  {
    title: 'Seamless page transitions',
    tag: 'navigation',
    body: 'Opening a topic dissolves the city into a blueprint. Coming back, the page is covered before its first paint and you land where you left off.',
  },
  {
    title: 'For everyone',
    tag: 'accessibility',
    body: 'Respects reduced-motion settings (the city holds still, the camera cuts), uses real dialogs and buttons, and works without JavaScript as plain links.',
  },
];

export const BUILD_FLOWS: { title: string; steps: { name: string; note: string }[] }[] = [
  {
    title: 'Publishing a change',
    steps: [
      { name: 'Edit', note: 'in a Git-based content editor' },
      { name: 'Draft', note: 'own branch and preview link' },
      { name: 'Review', note: 'merged only when approved' },
      { name: 'Check', note: 'every file against its schema' },
      { name: 'Live', note: 'static pages, served worldwide' },
    ],
  },
  {
    title: 'Loading this page',
    steps: [
      { name: 'HTML', note: 'server-rendered text and buttons' },
      { name: '3D chunk', note: 'downloads in parallel' },
      { name: 'Shaders', note: 'compiled before the first frame' },
      { name: 'First frame', note: 'the blueprint city appears' },
      { name: 'Scroll', note: 'drives the camera and the builds' },
    ],
  },
];

export const BUILD_NOTES: string[] = [
  'The free SEO audit runs on the server: it fetches the page you enter and checks titles, headings, image alt text, canonical and social tags, structured data, robots.txt and the sitemap. The speed score comes from Google PageSpeed Insights, a 6-month real-user trend from the Chrome UX Report, and it is rate-limited to stay fair.',
  'No ads, no tracking scripts and no cookies for visitors.',
];
