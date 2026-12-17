# Robs — "From blueprint to launch" portfolio

A scroll-driven 3D portfolio. The **main page** is a light, clay-style city where each project "compiles" from blue blueprint lines into a finished building as you scroll. Each project opens a **topic page** drawn as a full blueprint infographic.

**Stack:** Next.js 16 (App Router, static pages) · React 19 · React Three Fiber 9 · three.js 0.170 · TypeScript · deployed on Vercel.

## Commands

```bash
npm install        # once
npm run dev        # dev server  → http://localhost:3000
npm run build      # production build
npm run start      # serve the production build → http://localhost:3000
npm run typecheck  # TypeScript check
```

Requires Node 20+.

## Structure

```
content/                                  ← ALL editable copy (JSON) — see "Editing content"
├── site.json, home.json, resume.json
├── topics/<slug>.json                    ← one file per topic page (file name = URL)
└── projects/<slug>.json                  ← one file per project card
src/
├── app/
│   ├── (city)/layout.tsx, page.tsx       ← "/"        main page (clay theme, city.css)
│   ├── (topic)/layout.tsx                ← topic root layout (blueprint theme, topic.css)
│   ├── (topic)/[slug]/page.tsx           ← "/websites", "/toolkit", … (one static page per topic)
│   ├── sitemap.ts, robots.ts, icon.svg
├── content/
│   ├── schema.ts      ← zod schemas + types for everything in /content
│   ├── load.ts        ← server-only: reads + validates /content (invalid content fails the build)
│   └── helpers.ts     ← pure helpers shared by server and client
├── components/
│   ├── city/          ← CityExperience (HTML UI), CityScene (canvas, lazy-loaded), buildings (the 6 buildings as
│   │                    plain data), models (their 3D models), Building, Pipes, Robot, Director (scroll timeline,
│   │                    camera, free play, transitions)
│   └── topic/         ← TopicExperience (HTML UI), TopicScene (canvas, lazy-loaded), models (26 blueprint models),
│                        Station, Street, Sparks, Panels, minimap, text (canvas labels), Director
├── three/kit.tsx      ← <Part>, <AnimGroup>, <Molecule>: shared R3F building blocks
├── lib/               ← geometry helpers, math, fonts, site URL, page-transition flags
└── styles/            ← city.css, topic.css
```

The two route groups have **separate root layouts**, so the clay and blueprint stylesheets never mix. Moving between the city and a topic page is a full page load; the blueprint transition is built around that (sessionStorage flags in `lib/nav.ts`).

## How the 3D works

- **Performance rule:** the page UI (`*Experience.tsx`) must not import three.js, directly or through a helper. The canvases are loaded with `next/dynamic` after the text has painted; three-free data lives in `city/buildings.ts`, `topic/minimap.ts` and `lib/math.ts`. Each canvas starts paused and compiles its shaders first (`<Prewarm>` in `three/kit.tsx`).
- **Reduced motion:** `lib/motion.ts` — decorative loops, bursts and scripted smooth scrolling are off when the visitor's system asks for reduced motion.

- Every model part is a `<Part geo color p rot anim …/>`. The surrounding `KitProvider` gives it its material (clay on the city, blueprint fill on topic pages) and blueprint edges. Clipping planes reveal it bottom-up as it "builds".
- Each scene has one **Director** (`useFrame` with priority -1) that turns the scroll position into the story: build progress, camera, robot and UI state. Scene components register themselves in a small mutable store; React state is only updated when something visible changes (active card, progress, current section).

## Editing content

All copy lives in **`/content` as JSON**, validated at build time by `src/content/schema.ts` — a typo or missing field fails the build with the file name and the exact problem, so a broken edit never reaches the live site.

- **Site & SEO** (name, title, description, email, LinkedIn, structured data): `content/site.json`
- **Main page** (hero, the six cards, outro, robot lines): `content/home.json` — each card names its `building`; the 3D buildings themselves are in `src/components/city/models.tsx`.
- **Résumé:** `content/resume.json`
- **Topic pages:** `content/topics/<slug>.json` — the file name is the URL. `back` = its building, `order` = sort order, `obj` picks one of the 26 models in `src/components/topic/models.tsx`. A new file creates the route, sitemap entry and links.
- **Projects:** `content/projects/<slug>.json` — `topic` = the topic page it appears on, `order` = position; `sample: true` labels placeholder data.
- A CMS (Keystatic) on top of these files is planned — see `docs/09-admin-plan.md`.
- **Images:** add a `public/` folder and reference files as `/img/name.png`.

## Site URL (canonical, Open Graph, sitemap)

Set in `src/lib/site.ts`, resolved at build time:

1. `SITE_URL` env var (set it in Vercel → Settings → Environment Variables once you have a custom domain)
2. Vercel's production domain (automatic, e.g. `https://portfolio-xyz.vercel.app`)
3. `http://localhost:3000` locally

## Free SEO audit (`/api/audit`)

The "Free SEO audit" button on the main page runs Google PageSpeed Insights (Lighthouse scores + Core Web Vitals) and our own technical SEO checks (`src/lib/audit/`) on any public URL.

- **Needs `PSI_API_KEY`.** Without it, Google's shared anonymous quota is almost always used up and only the SEO checklist works. Get a free key: Google Cloud Console → enable *PageSpeed Insights API* → Credentials → Create API key (restrict it to that API). Add it in Vercel → Settings → Environment Variables, and locally in `.env.local` as `PSI_API_KEY=…`.
- **Real-user trend needs `CRUX_API_KEY`** (free, no billing). Google Cloud Console → enable *Chrome UX Report API* → Credentials → Create API key → restrict it to *Chrome UX Report API* only → add it as `CRUX_API_KEY` in Vercel and `.env.local`. The CrUX API has no paid tier (over its ~150/minute quota Google refuses, never bills); the site also caps itself at 60 calls a minute and caches each result for 12 hours (the data changes weekly). Without a working key the audit says the trend isn't set up and the server log says why. Switch: Keystatic → Settings → *Real-user trend on*.
- The server fetches visitor-supplied URLs, so `src/lib/audit/safeFetch.ts` blocks private/internal addresses (checked at connect time), non-standard ports, long redirect chains and oversized responses. Audits are limited to 8 per IP per 10 minutes per server instance.

## Deploy (Vercel + GitHub)

1. Push to GitHub (`main`).
2. vercel.com → **Add New… → Project** → import the repo → **Deploy**. Next.js is detected automatically.
3. Every push to `main` redeploys production; other branches get preview URLs.

## Notes

- `docs/` holds the original guides from the no-build prototype. The scene logic and behaviour are the same; file locations differ (see Structure above).
- Copy updated from the résumé (Dec 2026). No testimonials or unverified numbers on purpose.
- ⚠️ Section-02 images are blueprint illustrations, not real project screenshots yet.
- "Start a project" buttons open an email to the address in `src/lib/site.ts` (`CONTACT_EMAIL`).
