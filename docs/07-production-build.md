# 07 · Production build: Vite, performance, accessibility, SEO

The prototype has no build step, which makes it easy to run but means one large inline script and three.js loaded from a CDN. For the real site, move to **Vite**. The code is plain ES modules, so very little changes.

## 1. Migrate to Vite (multi-page)

```bash
npm create vite@latest robs-portfolio-app -- --template vanilla
cd robs-portfolio-app
npm i three@0.170.0
```

Target structure:

```
robs-portfolio-app/
├── index.html                  ← markup + CSS from site/index.html (no inline script)
├── websites.html … interactive.html
├── src/
│   ├── city/main.js            ← the inline <script type="module"> from index.html
│   ├── topic/main.js           ← site/topic.js
│   ├── topic/models.js         ← LIB + NOTES (export const LIB = {...})
│   ├── shared/geometry.js      ← RB, Cyl, Sph, Tor, gearGeo, arcGeo, shapeGeo (both pages use these)
│   ├── shared/particles.js     ← Bits
│   └── styles/{city,topic}.css
├── public/img/                 ← real screenshots, OG images
└── vite.config.js
```

`vite.config.js`:

```js
import { resolve } from 'path';
import { defineConfig } from 'vite';
const pages = ['index', 'websites', 'cloud', 'web-apps', 'marketing', 'stores', 'interactive'];
export default defineConfig({
  build: { rollupOptions: { input: Object.fromEntries(pages.map(p => [p, resolve(__dirname, `${p}.html`)])) } },
});
```

Changes when moving the code:
- Delete the `<script type="importmap">` blocks. Vite resolves `three` and `three/addons/...` from `node_modules`.
- Replace inline scripts with `<script type="module" src="/src/city/main.js"></script>`.
- Have `gen_topics.py` write into the Vite root, and point each topic page at `/src/topic/main.js`.
- `npm run dev` for development, then `npm run build`, which outputs `dist/` (deploy this).

**Optional:** move to React Three Fiber later, but only if you want React components for the UI. The current imperative three.js is lighter and already works.

## 2. Real 3D models (optional upgrade)

- Model the hero objects in **Blender**, export **GLB** with Draco compression, and load them with `GLTFLoader` + `DRACOLoader`.
- Keep the blueprint effect: run every loaded mesh through the same `add()` logic (clipping planes + `EdgesGeometry`).
- Keep each model under about 150 KB. Prefer flat colors over textures, which suits the clay and blueprint style.

## 3. Performance

| Item | How |
|------|-----|
| Cap pixel ratio | Already `Math.min(devicePixelRatio, 2)`. Use `1.5` on phones |
| Quality tiers | Measure FPS for the first 2 s. If under 45, turn off shadows (`renderer.shadowMap.enabled = false`), halve particle rates and set pixel ratio to 1 |
| Pause when hidden | `document.addEventListener('visibilitychange', …)` to stop the loop in background tabs |
| Lazy-load topic pages | Already separate pages. Vite also splits shared code |
| Fonts | Self-host the two Google fonts (`woff2`) and preload them |
| Budgets | First paint < 2 s on 4G. JS < 250 KB gzipped (three core is about 150 KB) |

## 4. Accessibility

- **Reduced motion:**
  ```js
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ```
  When set, skip camera travel (cut and fade between sections), disable particles, robot hops and the zoom transition, and show the finished state immediately.
- Every text panel is real HTML, so screen readers can read it. Mark the canvas `aria-hidden="true"`.
- Keyboard: make steps and mini-map buttons focusable with visible focus styles (`:focus-visible`).
- Contrast: keep body text at least 4.5:1 on blueprint blue. White and `rgba(255,255,255,.78)` pass. Re-check if you change `--paper`.
- Don't block pinch-zoom (already preserved).

## 5. SEO

- One unique `<title>` and `<meta name="description">` per page (the generator already does this from the intro text).
- Open Graph and Twitter tags with a 1200×630 screenshot per topic:
  ```html
  <meta property="og:title" content="Business Websites — Robs">
  <meta property="og:image" content="https://your-domain.com/img/og-websites.png">
  ```
- JSON-LD on `index.html`:
  ```html
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"Person","name":"Robin Berido Jr.",
   "jobTitle":"Full Stack Developer & Project Lead","url":"https://your-domain.com",
   "knowsAbout":["WordPress","Laravel","React","Three.js","Shopify","HubSpot","AWS"]}
  </script>
  ```
- `sitemap.xml` + `robots.txt` listing all 7 pages.
- Add a `<noscript>` fallback with links to each topic page.

## 6. Analytics (recommended events)

| Event | When |
|-------|------|
| `project_built` | A building reaches "Live" (city) |
| `learn_more` | A card CTA is clicked (which topic) |
| `topic_section` | A topic section's panel shows |
| `start_project` | Any "Start a project" click |
| `free_play` | Free play entered |

Plausible, Umami or GA4 all work. Fire events from the existing places where classes are toggled (`cards.forEach(…toggle('show'…))`, etc.).
