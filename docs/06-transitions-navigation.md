# 06 · Transitions & navigation

## City → blueprint ("Learn more")

`index.html`: `openBlueprint(i, href)` starts a 1.7 s transition (`trans.dir = 1`):

1. The world freezes at the current scroll (`trans.s`) and page scroll locks. UI fades out via `body.leaving`.
2. **`bpPrepare()`** (once) makes every mesh material transparent and remembers its original opacity and colors.
3. **`bpApply(a)`** with `a` going 0 → 1, each frame:
   - background, fog and ground → blueprint blue `#1d4e9e`
   - clay meshes fade out, blueprint edge lines turn white and show at full height (`wirePlane.constant = 1e4`)
   - blue grid fades out, white grid fades in
4. The camera flies toward the building (`radius + 8` away, at 55% height).
5. From t = 0.62 the `#bpveil` overlay (grid-paper screen) fades in.
6. At t = 1: `sessionStorage['bp-arrive'] = '1'` → `location.href = href`.

The topic page sees `bp-arrive`, skips its loading steps and reveals in about 0.1 s. Its camera starts close to model 01 (`camPos (5, 4.2, 12)`) and pulls back, so the move feels continuous.

## Blueprint → city ("← Back", logo, "Back to the city")

1. `topic.js` intercepts every `a[href$=".html"]`. It shows the grid-paper loader (0.45 s) and sets `bp-return` (going to `index.html`) or `bp-arrive` (going to another topic), then navigates.
2. `index.html` sees `bp-return`: it hides its loader, shows `#bpveil` and runs `trans.dir = -1` (1.4 s), so the scene starts as blueprint and turns back into clay. **`bpRestore()`** then puts every material back exactly as it was.
3. The hash (`#wp`, …) jumps to that building's finished state through `applyHash()`. It runs immediately, on `load` and after 60 ms, so it overrides the browser's own anchor jump to the top of the section.

## Scroll resets on topic pages

Topic pages must always open at section 01:
- inline `<head>` script: `history.scrollRestoration = 'manual'; scrollTo(0,0)`
- `topic.js`: `scrollTo(0,0)` at start, again on `load`, and on `pageshow` (back/forward cache) with `restart()`

## In-page navigation

| Page | Control | Action |
|------|---------|--------|
| City | Scroll / swipe vertically | Tour |
| City | Drag sideways | Look around (springs back) |
| City | Click a building | Jump to its finished state |
| City | Left dots | Jump to a project |
| Topic | Scroll | Next section (camera moves sideways) |
| Topic | Steps bar / mini-map pad | `goTo(i)` (smooth scroll to `f = 0.72`) |
| Topic | `data-goto="last"` / `"1"` links | Jump to CTA / first feature |

## Gotchas

- `sessionStorage` can be blocked in some privacy modes. Every access is wrapped in `try/catch`, so the page then simply loads without the fancy transition.
- If you add new internal links on topic pages, they get the blueprint fade automatically as long as the `href` ends in `.html` (or `.html#id`).
- External links (`https://…`) aren't intercepted.
