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
src/
├── app/
│   ├── (city)/layout.tsx, page.tsx       ← "/"        main page (clay theme, city.css)
│   ├── (topic)/layout.tsx                ← topic root layout (blueprint theme, topic.css)
│   ├── (topic)/[slug]/page.tsx           ← "/websites", "/toolkit", … (one static page per topic)
│   ├── sitemap.ts, robots.ts, icon.svg
├── content/
│   ├── city.ts        ← hero, project cards, outro, résumé text
│   └── topics.ts      ← all six topic pages (sections, highlights, features…)
├── components/
│   ├── city/          ← CityExperience (HTML UI), CityScene (canvas), models (6 buildings),
│   │                    Building, Pipes, Robot, Director (scroll timeline, camera, free play, transitions)
│   └── topic/         ← TopicExperience (HTML UI), models (26 blueprint models), Station, Street,
│                        Sparks, Panels, text (canvas labels), Director
├── three/kit.tsx      ← <Part>, <AnimGroup>, <Molecule>: shared R3F building blocks
├── lib/               ← geometry helpers, math, fonts, site URL, page-transition flags
└── styles/            ← city.css, topic.css
```

The two route groups have **separate root layouts**, so the clay and blueprint stylesheets never mix. Moving between the city and a topic page is a full page load; the blueprint transition is built around that (sessionStorage flags in `lib/nav.ts`).

## How the 3D works

- Every model part is a `<Part geo color p rot anim …/>`. The surrounding `KitProvider` gives it its material (clay on the city, blueprint fill on topic pages) and blueprint edges. Clipping planes reveal it bottom-up as it "builds".
- Each scene has one **Director** (`useFrame` with priority -1) that turns the scroll position into the story: build progress, camera, robot and UI state. Scene components register themselves in a small mutable store; React state is only updated when something visible changes (active card, progress, current section).

## Editing content

- **City text and cards:** `src/content/city.ts`. The buildings themselves are in `src/components/city/models.tsx`.
- **Topic pages:** `src/content/topics.ts`. Adding an entry creates the route, sitemap entry and links. `obj` picks one of the 26 models in `src/components/topic/models.tsx`.
- **Images:** add a `public/` folder and reference files as `/img/name.png`.

## Site URL (canonical, Open Graph, sitemap)

Set in `src/lib/site.ts`, resolved at build time:

1. `SITE_URL` env var (set it in Vercel → Settings → Environment Variables once you have a custom domain)
2. Vercel's production domain (automatic, e.g. `https://portfolio-xyz.vercel.app`)
3. `http://localhost:3000` locally

## Free SEO audit (`/api/audit`)

The "Free SEO audit" button on the main page runs Google PageSpeed Insights (Lighthouse scores + Core Web Vitals) and our own technical SEO checks (`src/lib/audit/`) on any public URL.

- **Needs `PSI_API_KEY`.** Without it, Google's shared anonymous quota is almost always used up and only the SEO checklist works. Get a free key: Google Cloud Console → enable *PageSpeed Insights API* → Credentials → Create API key (restrict it to that API). Add it in Vercel → Settings → Environment Variables, and locally in `.env.local` as `PSI_API_KEY=…`.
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
