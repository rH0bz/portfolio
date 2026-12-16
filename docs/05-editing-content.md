# 05 · Editing content

## Where content lives now (Next.js site)

Everything below section A describes the original no-build prototype. In the current site **all copy is JSON in `/content`**, validated at build time (`src/content/schema.ts`):

| File | What |
|---|---|
| `content/site.json` | Site name, title, description, email, LinkedIn, person data for Google |
| `content/home.json` | Hero, the six building cards (`building` = which building), outro, robot speech |
| `content/resume.json` | Résumé popup |
| `content/topics/<slug>.json` | One topic page each (file name = URL); `back` = its building, `order` = sort order |
| `content/projects/<slug>.json` | One project card each; `topic` = page it appears on, `order` = position |

Invalid content (missing field, bad colour, unknown topic…) **fails the build** with the file name and the problem.

**Easiest way to edit: the content editor.** Run `npm run dev` and open <http://localhost:3000/keystatic>: forms for every file, saved straight to `/content` (then commit as usual). Once GitHub mode is set up, the same editor runs on the live site and saves to a branch for review (`docs/09-admin-plan.md`).

Topic sections are stored the way the editor saves them, `{ "discriminant": "<kind>", "value": { obj, label, kick, title, text, … } }`. The site reads them as `{ kind, … }` (the kinds table below still applies).

> The copy was updated from the résumé in Dec 2026. Testimonials and numeric stats were removed on purpose: only add them back with real, verifiable figures and attributed quotes. The section-02 images are still blueprint illustrations, not real screenshots.

## A. Main page (`site/index.html`)

| What | Where (search for) |
|------|--------------------|
| Hero headline + intro | `<header class="ui hero"` |
| Project cards (title, text, tags) | `<article class="ui card" data-i="0">` … `data-i="5"` |
| Card button target | `href="websites.html"` etc. inside each card |
| Building labels | `name:` in the `PROJECTS` array |
| Closing panel | `<section class="ui outro"` |
| Résumé popup | `<div class="ui modal" id="resume">` |
| Robot speech | `const SAYS = [...]` |
| Loading messages | `const steps = [...]` near the end |

**Keep the indexes aligned:** card `data-i`, the `<section id>` order and the `PROJECTS` order must all match (0 = first building in the tour).

### Make "Start a project" work

Every CTA is `href="#" onclick="return false"`. Swap in your real link:
```html
<a class="btn primary" href="https://cal.com/your-name">Start a project</a>
<!-- or -->
<a class="btn primary" href="mailto:you@example.com">Start a project</a>
```
Search for `Start a project` in `index.html` and in `tools/gen_topics.py`.

## B. Topic pages: edit the content table, then regenerate

Don't hand-edit `websites.html` etc. Edit `TOPICS` in `tools/gen_topics.py`, then run:

```bash
python3 tools/gen_topics.py site
```

### Topic fields

```python
dict(slug='websites',            # file name → websites.html
     back='wp',                  # main-page building id for "← Back"
     name='Business Websites',
     accent='#2f6bff',           # topic color (chip, highlights, filled parts)
     hi='#9fd0ff',               # light version for text on blueprint blue
     soft='#e4ecff',             # (legacy, unused by blueprint theme)
     mock='site',                # mock screenshot style: 'site' | 'dashboard' | 'shop'
     sections=[ … 5 sections … ])
```

### Section kinds

Every section needs `obj`, `label`, `kind`, `kick`, `title` and `text`. Wrap a word in `<em>…</em>` in `title` to highlight it.

| `kind` | Extra fields | Renders |
|--------|--------------|---------|
| `intro` | `highlights=[text ×3]` | h1, 3 highlight boxes, "Start a project" (email) + "See how it works" |
| `features` | `feats=[title ×3]` | 3 numbered feature boxes |
| `image` | `caption` | Line-art mock screenshot + caption |
| `highlights` | `highlights=[text ×3]` | 3 highlight boxes |
| `work` | none (cards are the files in `content/projects/` whose `topic` is this page) | Row of project cards; clicking one opens the project popup |
| `cta` | none | Buttons + links to the other 5 topics |

Callouts are filled in automatically (highlights for `intro`/`highlights`, feature titles for `features`). For `image` and `cta` they come from `NOTES` in `topic.js`.

### Project cards (`content/projects/*.json`)

Each topic's `work` section shows the project files whose `topic` is that page's slug, sorted by `order`. Fields: `title`, `platform`, `type`, `summary`, `skills`, `stack`, `art` (generated preview style), and optionally `year`, `client`, `description`, `live`, `caseStudy`, `images` (real screenshots: home, inner page, mobile). Entries with `sample: true` are labelled as sample data on the site — replace them with real projects, then remove the flag.

### Use a real screenshot instead of the mock

In `panel()` for the `image` kind, replace `mock_svg(...)` with an image:
```python
out.append(f'<figure class="shot box"><img src="img/{t["slug"]}-shot.webp" alt="{html.escape(s["caption"])}" loading="lazy" style="width:100%;border-radius:4px"><figcaption>…</figcaption></figure>')
```
Put images in `site/img/`. For the blueprint look, add `style="filter:grayscale(1) contrast(1.1);mix-blend-mode:screen"` or export line-art versions.

### Add or remove a section

Add or remove a `dict(...)` in `sections`. The engine, steps bar and mini-map all adapt automatically. Keep 3–7 sections per page.

### Add a 7th topic

1. Add a new entry to `TOPICS` and regenerate.
2. On the main page: add a building to `PROJECTS`, a `<section class="proj" id="…">`, a card with the matching `data-i`, and a pipe in `ROUTES`. Place it at a free `pos`, since the city spans about ±20 units.

## C. Colors

| Where | Variable |
|-------|----------|
| Main page palette | `const COL = {…}` + CSS `:root{--blue…}` |
| Blueprint paper | `PAPER = 0x1d4e9e` in `topic.js` and `--paper` in `topic.css` |
| Per-topic accent | `accent`, `hi` in `TOPICS` |
