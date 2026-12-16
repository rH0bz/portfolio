# 04 · Topic pages: blueprint engine (`site/topic.js` + `topic.css`)

All six topic pages share one engine. A page only provides HTML panels. `topic.js` reads them and builds the scene.

## 1. Page anatomy (generated HTML)

```html
<body data-accent="#2f6bff" data-hi="#9fd0ff">          <!-- topic colors -->
<main>                                                    <!-- scroll spacers -->
  <div style="height:170vh"></div> × 5  +  <div style="height:100vh"></div>
</main>
<section class="panel" data-obj="browser" data-label="Overview"
         data-callouts="50+ websites launched|95+ performance score|2–6 wks typical timeline">
  …real HTML text (SEO-friendly)…
</section>
… 5 panels …
<nav id="steps"></nav> <div id="minimap"></div> <div class="titleblock">…</div>
<script type="module" src="topic.js"></script>
```

| Attribute | Meaning |
|-----------|---------|
| `data-obj` | Which 3D model from `LIB` to draw for this section |
| `data-label` | Name in the steps bar, mini-map tooltip and title block |
| `data-callouts` | Up to 3 labels joined with `\|`. If missing, the defaults from `NOTES[obj]` are used |

## 2. Scroll → section mapping

```js
H = innerHeight * 1.7                      // one section = 1.7 screens of scroll
p = smooth / H;  k = floor(p);  f = p - k  // section index + local progress
```

| `f` | What happens |
|-----|--------------|
| 0 → 0.40 | Camera glides **sideways** from model `k-1` to `k` (`SP = 32` units apart) with a small lift and dolly |
| 0.10 → 0.52 | Model `k` **draws in**: `ct = (f - .1) / .42` |
| > 0.45 | Text panel slides in |
| after drawn | Callouts fade in one by one (desktop only) |

Section 0 draws itself on page load (time-based) instead of on scroll.

## 3. "Full blueprint" rendering

No lights or shadows: everything is `MeshBasicMaterial` and line materials on blueprint blue (`PAPER = #1d4e9e`).

Each model has two clipping planes:

| Plane | Shows | Material |
|-------|-------|----------|
| `reveal` (y ≤ h) | Drawn part | Bright white edges (`wireMat`, opacity .95) + translucent fill |
| `ghost` (y ≥ h) | Not yet drawn | Faint edges (`faintMat`, opacity .16) as a preview of the plan |

Fill by color (`fillOf`): accent → `--hi` tint 30%, yellow → white 22%, navy → white 14%, everything else → white 5.5%.

`edgesFor()` picks how to outline each shape:
- rounded boxes → crisp box edges
- spheres → a low-poly 14×8 sphere so the lat/long lines read as a drawing
- everything else → `EdgesGeometry(geo, wa ?? 25)`

## 4. Model library (`LIB`)

Each builder is `name({ add, group, mat, wireMat, faintMat }, A) { … return [[obj, animFn]]? }`, where `A` is the topic accent. Every model sits on an 11 × 8.5 pad (added automatically).

| Topic | Sections → models |
|-------|-------------------|
| Business Websites | `browser` → `blocks` → `kanban` → `seo` → `board` → `rocket` |
| Toolkit | `integrations` → `browser` → `blocks` → `cloud` → `seo` → `rocket` |
| Custom Web Apps | `machine` → `integrations` → `kanban` → `board` → `database` → `gears` |
| Marketing Websites | `board` → `browser` → `bars` → `funnel` → `contacts` → `envelope` |
| Online Stores | `storefront` → `cart` → `phone` → `gauge` → `coins` → `packages` |
| Interactive Experiences | `molecule` → `cubes` → `bounce` → `cursor` → `browser` → `rocket` |

**Add a new model:**
```js
// in LIB
trophy({ add, group }, A) {
  add(Cyl(1.2, .6, 1.6, 32), A, 0, 2.6, 0, { wa: 40 });           // cup
  add(Cyl(.25, .25, 1.2, 16), W, 0, 1.2, 0);                       // stem
  add(RB(2.2, .4, 2.2, .1), NV, 0, .6, 0);                         // base
  add(Sph(.35), Y, 0, 4.4, 0, { anim: (m, t) => m.position.y = 4.4 + Math.sin(t*2)*.2 });
},
// in NOTES
trophy: ['Award', 'Results', 'Recognition'],
```
Then use `obj='trophy'` in the content table (doc 05).

## 5. Infographic layer

- **Callouts:** anchor ring on the model → elbow leader line → numbered label sprite (`labelTex` draws on a canvas). Positions come from the model's bounding box (top-right, middle, bottom). They have `depthTest: false` so they're never hidden and are drawn last.
- **Measurements (`addDims`):** a width line in front ("W 11.0 m") and a height line on the left, plus corner crosshairs, a dashed centerline, a numbered circle on the street and a big ground number.
- **Street:** two rails, a dashed center line, a ruler with ticks every 2 units and numbers every 10.
- **Flow chevrons:** seven per gap, sliding from one section to the next.
- **Scenery:** seeded random (`seed = 11`), so it's the same every visit: wireframe trees, buildings with floor lines, outline clouds and cranes with swinging hooks.
- **Sparks:** 500 instanced camera-facing squares at the drawing line.

## 6. UI

| Element | Notes |
|---------|-------|
| Steps bar (`#steps`) | Built from panels, click → `goTo(i)` (lands at `f = 0.72`) |
| Mini-map (`#minimap`) | SVG site plan: pads fill when drawn, current pad highlighted, "you are here" dot follows the camera, click to jump |
| Title block | Drawing / Sheet `02 / 05` / Section / Scale / Drawn by |
| Ruler track | Bottom bar showing overall scroll progress |
| `.box` | Card style with blueprint corner brackets |

Phone layout (≤ 820 px): the panel becomes a bottom sheet, callouts and the title block are hidden, and the mini-map is compact under the header.

## 7. Camera framing

```js
desktop: desPos(camX + 2.5, 10, 35)   desLook(camX - 2.4, 3.8, 0)   // model sits right of the text
phone:   desPos(camX + 3,   14, 35)   desLook(camX + .3, -2.6, 0)   // model sits above the bottom sheet
```
