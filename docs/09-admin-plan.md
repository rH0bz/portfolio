# Admin plan: content management & control

Agreed on 2026-12-16. **Status: Phase 0 done (2026-12-16) — next: Phase 1 (ask open decisions 1–2 first).** Update the status line and the checklist at the bottom as phases land.

## Goal

Edit the site's text, projects and screenshots without touching code, and control risky features (the free SEO audit) instantly — while keeping the site static, fast and free to run.

## Decision

- **Content → Git-based CMS: [Keystatic](https://keystatic.com)** at `/keystatic`. Edits are commits to GitHub → Vercel rebuilds (~1 min). Free, versioned, revertible, no database. Supports Next ≥14 and React 19 (checked Dec 2026: `@keystatic/core` 0.6.10, `@keystatic/next` 5.0.5).
- **Control → small custom admin** at `/admin`: feature switches in **Vercel Edge Config** (instant, no redeploy), audit log + leads in a small database (**Upstash Redis** preferred; Neon Postgres if richer reports are wanted).
- Rejected: hosted CMS (Sanity/Contentful) — another service + runtime fetching for a single editor; fully custom editor — most work for least gain.

```
 /keystatic  edit text / upload screenshots ─► commit to GitHub ─► Vercel rebuild ─► live
 /admin      switches & limits ─► Edge Config (instant) ─► read by /api/audit and pages
             audit log & leads ◄─ database ◄─ /api/audit and the contact form
```

## What becomes editable

| Area | Fields | Source after Phase 0 |
|---|---|---|
| Site & SEO | name, title, description, email, LinkedIn, share image | `content/site.json` |
| Main page | hero, outro, robot lines, the six cards | `content/home.json` |
| Résumé | name, subtitle, about, capabilities, experience, education | `content/resume.json` |
| Topic pages | one file per topic: colours, sections (label, title, text, features/highlights/caption) | `content/topics/<slug>.json` |
| Projects | one file per project: topic, order, card + popup fields, screenshots, `sample` flag | `content/projects/<slug>.json` |
| Controls (Phase 3) | audit on/off, PSI on/off, audit limit, hide sample projects, notice banner | Edge Config |
| Insights (Phase 3–4) | audit runs, leads | database |

3D models, layout and code stay in code.

## Phases

### Phase 0 — content into data files (~1 day, no visible change)
- Move copy from `src/content/*.ts` + `src/lib/site.ts` into `content/**/*.json`.
- Validate with zod schemas at build time — invalid content **fails the build** instead of breaking the live site.
- Pages load content on the server (`src/content/load.ts`) and pass it to client components as props (client components must not import content directly — a CMS can't edit what is bundled as code).
- Routes, sitemap, satellites and links keep deriving from content.

### Phase 1 — content editor `/keystatic` (1–2 days)
- Singletons: Site & SEO, Home, Résumé. Collections: Topics (sections as a conditional/array field matching the section kinds), Projects.
- GitHub mode auth (GitHub App) — only repo collaborators can edit. Local mode for `npm run dev`.
- Edit on a branch → Vercel preview → merge to `main` to publish.

### Phase 2 — project screenshots (~½ day)
- Image fields upload to `public/img/projects/`; render with `next/image`; generated art stays as fallback; alt text required.

### Phase 3 — control panel `/admin` (2–3 days)
- Auth: GitHub login (Auth.js) allowlisted to the owner's GitHub account; checked server-side on every admin route and API.
- Edge Config switches: `auditEnabled`, `psiEnabled`, `auditLimit`, `hideSampleProjects`, `banner`.
- Audit log (URL, time, device, scores, issue counts — **no raw IPs**, only a salted hash for rate limiting); shared rate limit replaces today's per-instance in-memory one.
- Dashboard: audits/day, top audited sites, PSI quota use.

### Phase 4 — leads (~1 day)
- Replace mailto "Start a project" / "Email me this report" with a short form → stored lead + email notification (Resend free tier). Honeypot + rate limit against spam.

## Security notes
- Server-side auth on every admin request; owner-only allowlist.
- Secrets only in Vercel env vars (GitHub App, Edge Config token, DB, `PSI_API_KEY`).
- CMS writes content files only; every change is a GitHub commit with author → revertible.
- Admin routes `noindex` and disallowed in robots.txt.

## Cost
All free tiers: GitHub, Vercel Hobby (Edge Config, functions), Upstash/Neon, Resend (100/day), Google PageSpeed API.

## Decisions made (2026-12-16)
1. **Editors: multiple users; the owner is superadmin.**
   - Keystatic (Phase 1): editors sign in with GitHub and are added as repo collaborators. Phase 3 `/admin` gets roles: `superadmin` (owner: switches, limits, editor management) and `editor` (content only).
   - "Only the superadmin publishes" = a GitHub branch rule on `main` (PR + owner approval). **The repo is private, and GitHub Free doesn't enforce branch rules on private repos** → still to choose: (a) make the repo public (free; secrets are never in the repo), (b) GitHub Pro, or (c) stay private and rely on the editor workflow.
2. **Preview before publishing: yes.** Editors work on a branch in Keystatic → Vercel preview deployment → superadmin merges to `main`.
   - Vercel Hobby previews require the owner's Vercel login by default and Hobby can't add members → for editors to view previews: disable Vercel Authentication for previews (Settings → Deployment Protection; previews become public-but-unguessable) or share via preview share links.

## Phase 1 technical notes
- Keystatic stores a conditional field (section `kind`) as `{ "discriminant": "...", "value": {...} }` — Phase 1 migrates `content/topics/*.json` sections to that shape once and `load.ts` normalizes back to the flat `Section` type (no UI change).
- Keystatic needs its own route group + root layout (the site already has two root layouts: `(city)` and `(topic)`).
- GitHub mode env vars (set by Keystatic's setup flow): `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.

## Open decisions (ask before the relevant phase)
- Before Phase 1 goes live: repo visibility / GitHub Pro (see decision 1) and Vercel preview access (decision 2).
- Phase 4: switch to a contact form, or keep mailto?
- Phase 3: database — Upstash Redis (recommended) or Neon Postgres?

## Checklist
- [x] Phase 0 — content in `content/**/*.json`, zod validation, server-side loading (2026-12-16)
- [ ] Phase 1 — Keystatic at `/keystatic`
- [ ] Phase 2 — project screenshots
- [ ] Phase 3 — `/admin` switches, audit log, dashboard
- [ ] Phase 4 — leads form
