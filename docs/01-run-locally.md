# 01 · Run locally

## Requirements

- Any modern browser (Chrome, Edge, Safari 16+, Firefox)
- A local web server. Either:
  - **Python 3** (already on macOS and most Linux), or
  - **Node.js 18+** (for `npx serve`, and later for Vite)
- An internet connection for the CDN (three.js from jsDelivr, fonts from Google Fonts), unless you set up offline mode below

## Start the server

```bash
cd robs-portfolio

# Option A — Python
python3 -m http.server 5173 -d site

# Option B — Node
npx serve site -l 5173
```

Then open:

| Page | URL |
|------|-----|
| City (main page) | http://localhost:5173/ |
| A topic page | http://localhost:5173/websites.html |
| City, jumped to a finished building | http://localhost:5173/#wp (also `#cloud`, `#laravel`, `#hubspot`, `#shopify`, `#react`) |

> **Why not just double-click `index.html`?** Browsers block ES modules and import maps on `file://` pages, so you'd get a blank screen.

## Offline mode (no CDN)

Every page loads three.js through an **import map** in its `<head>`:

```html
<script type="importmap">
{"imports":{
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
}}
</script>
```

To run without internet:

```bash
cd site
npm init -y && npm i three@0.170.0
# point the import maps at the local copy (macOS: use  sed -i ''  instead of  sed -i)
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#./node_modules/three/#g' *.html
```

Fonts will fall back to system fonts while offline. Pin the version to **0.170.0**: the code uses `NeutralToneMapping` and `scene.environmentIntensity`, which older versions don't have.

## Test on your phone

1. Put your phone and computer on the same Wi-Fi.
2. Start the server on all network interfaces:
   ```bash
   python3 -m http.server 5173 -d site --bind 0.0.0.0
   ```
3. Find your computer's IP (`ipconfig getifaddr en0` on macOS, `ipconfig` on Windows), then open `http://<your-ip>:5173` on the phone.

What to check on a real phone:
- Sideways swipe on the city turns the view, and vertical swipe scrolls
- The free-play joystick, and that the page doesn't scroll while flying
- Smoothness on a mid-range Android (see the quality tiers in doc 07)

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Blank page, console says `Failed to resolve module specifier "three"` | The import map is missing or broken, or you opened the file via `file://` |
| Blank page offline | CDN unreachable, so use offline mode |
| Topic page opens at the last section | Hard-refresh. Pages force `scrollTo(0,0)`, but an old cached file might not |
| Everything looks washed out or too dark | Make sure three is **0.170.0** (tone mapping differs between versions) |
