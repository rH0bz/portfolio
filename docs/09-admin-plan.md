# Admin plan: content management & control

Agreed on 2026-12-16. **Status (2026-12-17): Phases 0–2 live. Phase 1 go-live done except step 6 (add collaborators when there are editors). Phase 3 replaced by a Keystatic Settings page — no `/admin`, no database. Next: Phase 4 (leads), only if wanted.** Update the status line and the checklist at the bottom as phases land.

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

### Phase 2 — what was built (2026-12-17)
- Projects have `shots: { home, inner, mobile }`, each `{ image, alt }`. In Keystatic: **Projects → a project → Screenshots**. Uploads go to `public/img/projects/<project>/shots/<view>/image.<ext>`.
- A view without an image keeps the generated art. The "real screenshots coming soon" note shows only when no view has an image.
- The build fails if an image has no alt text, isn't png/jpg/webp/avif, or the file is missing from `/public`.
- Rendered with `next/image` (`fill`, sized per slot). Desktop shots are cropped from the top; mobile shots are shown whole (`contain`). `next.config.ts` limits optimization to `/img/projects/**`.
- Replaced the unused `images` path list (no project used it).
- Verified: Keystatic's reader and the site loader both parse a project with 2 of 3 shots; missing alt / missing file fail; page renders the optimized image; production build passes.
- Note: a `content/…` branch created before this change doesn't have the new fields. Make a fresh branch from `main` (or update the old one) before uploading.

### Phase 3 — replaced (2026-12-17): Keystatic Settings instead of `/admin`
Decided with the owner: for a single-owner portfolio, Keystatic covers the switches; roles are already handled by GitHub collaborators + the `main` ruleset. No `/admin`, no Edge Config, no database.
- **Keystatic → Controls → Settings** edits `content/settings.json`: `auditEnabled` (hides the button, API returns 503), `speedTestEnabled` (skips PageSpeed, SEO checks still run), `auditLimit` (per visitor per 10 min), `hideSampleProjects` (dropped in `load.ts`), `notice` (pill above the home headline; blank = hidden).
- Changes go live with the next build (~1 min), not instantly.
- `src/content/settings.ts` imports the JSON so `/api/audit` gets it bundled; pages get it via `getContent()`. `fromEditor` moved to `src/content/editorShape.ts` so the API doesn't pull in the fs loader.
- Verified on the dev server: each switch flips the home page / API / project cards and restoring brings everything back; production build passes.
- Not done, add later only if needed: audit log + dashboard and a shared rate limit (both need a database, e.g. Upstash Redis). Vercel's function logs show audit requests meanwhile.

#### Original Phase 3 plan (not built)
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
   - "Only the superadmin publishes" = a GitHub branch rule on `main` (PR + owner approval). **Chosen: option A, the repo is public** (2026-12-16; history scanned, no secrets). On public repos GitHub Free enforces branch rules.
2. **Preview before publishing: yes.** Editors work on a branch in Keystatic → Vercel preview deployment → superadmin merges to `main`.
   - Vercel Hobby previews require the owner's Vercel login by default and Hobby can't add members → for editors to view previews: disable Vercel Authentication for previews (Settings → Deployment Protection; previews become public-but-unguessable) or share via preview share links.

## Phase 1 technical notes
- Keystatic stores a conditional field (section `kind`) as `{ "discriminant": "...", "value": {...} }` — Phase 1 migrates `content/topics/*.json` sections to that shape once and `load.ts` normalizes back to the flat `Section` type (no UI change).
- Keystatic needs its own route group + root layout (the site already has two root layouts: `(city)` and `(topic)`).
- GitHub mode env vars (set by Keystatic's setup flow): `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.

### What was built (2026-12-16)
- `keystatic.config.ts` — every JSON field defined (Keystatic drops unknown fields on save). Storage: `local` in dev, `github` (repo rH0bz/portfolio, branches `content/…`) in production or with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`.
- `src/content/constants.ts` — option lists shared by zod and Keystatic (keeps zod out of the editor bundle).
- `src/app/(keystatic)/keystatic/` — own root layout, noindex. `src/app/api/keystatic/[...params]/route.ts`.
- `editor.ts`: in production the editor and its API are off (message / 404) until the three GitHub env vars exist — the build doesn't fail without them.
- `load.ts` `fromEditor()`: `{discriminant, value}` → `{kind, ...}`, drops `""`/`null`. Keystatic saves `sample: false`, `images: []` and omits blank text — all valid.
- `robots.txt` disallows `/keystatic` and `/api/`.
- Verified: build passes; Keystatic's reader parses all 23 files; an edit + save in the editor round-trips and the page still renders; public page bundles contain no editor or zod code.

### Phase 1 go-live (owner steps) — steps 1–5 done 2026-12-17, step 6 when editors join
Where things stand: Phase 1 is pushed (7bb5a44). The live `/keystatic` shows "isn't set up yet" until step 3.
Locally, `.env.local` already has `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`. Commit 62557b9 (dev-only `allowedDevOrigins: ['127.0.0.1']`) is local and not pushed; the live site doesn't need it.

1. ✅ **Create the GitHub App (local).** Done 2026-12-17.
   - Run `npm run dev` and open **http://127.0.0.1:3000/keystatic**. Use 127.0.0.1, not localhost: Keystatic's GitHub mode redirects there.
   - Click **Log in with GitHub** to reach the Keystatic Setup page.
   - **Deployed App URL:** `https://robs-portfolio-three.vercel.app`. This adds the live sign-in callback automatically.
   - Leave **Organization** blank, click **Create GitHub App**, then confirm on GitHub.
   - Keystatic writes 4 keys into `.env`, which is gitignored. Never paste them in chat or commit them.
   - Restart the dev server so it reads `.env`.
2. ✅ **Install the app.** Done 2026-12-17 — editor dashboard loads on branch `main` as rH0bz. Log in with GitHub again and install the app on **Only select repositories → portfolio**. Saving in the editor now creates a `content/…` branch.
3. ✅ **Vercel → Settings → Environment Variables (Production).** Done 2026-12-17. Note: Vercel refuses `secret` visibility for `NEXT_PUBLIC_*` — the app slug uses `config` visibility.
   - Add `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`, copied from `.env`.
   - Do not add `NEXT_PUBLIC_KEYSTATIC_STORAGE`.
   - **Redeploy**: `NEXT_PUBLIC_*` values are baked in at build time.
   - Test by signing in at `https://robs-portfolio-three.vercel.app/keystatic`.
4. ✅ **GitHub branch rule.** Done 2026-12-17: ruleset `protect main` — restrict deletions, block force pushes, PR with 1 approval; bypass: Repository admin (the owner can't approve their own PRs). Repo → Settings → Branches (or Rules → Rulesets) → `main`: require a pull request with 1 approval, and don't allow bypassing (the owner may be the only bypass).
   - Resulting flow: an editor saves, then clicks **Create pull request** in the editor; Vercel builds a preview; the owner reviews and merges, which publishes.
5. ✅ **Vercel → Deployment Protection.** Done 2026-12-17. Turn off Vercel Authentication for previews, so editors can open preview links.
6. **Collaborators.** Add each editor as a repo collaborator with **Write** access.
7. **Optional.** Remove `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` from `.env.local` so local editing writes files directly again.

Known harmless dev-overlay "1 Issue" on `/keystatic/setup`: a React `value` without `onChange` warning inside Keystatic's own form, plus a refresh-token 404 while logged out.

## Open decisions (ask before the relevant phase)
- Phase 4: switch to a contact form, or keep mailto?
- Phase 3: no database for now. If an audit log or a shared rate limit is wanted later: Upstash Redis (recommended) or Neon Postgres.

## Checklist
- [x] Phase 0 — content in `content/**/*.json`, zod validation, server-side loading (2026-12-16)
- [x] Phase 1 — Keystatic at `/keystatic`, local mode (2026-12-16)
- [x] Phase 1 go-live — GitHub App + env vars + branch rule (2026-12-17; step 6 collaborators when needed)
- [x] Phase 2 — project screenshots (2026-12-17)
- [x] Phase 3 — replaced by Keystatic Settings (2026-12-17); audit log/dashboard deferred
- [ ] Phase 4 — leads form
