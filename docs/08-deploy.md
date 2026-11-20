# 08 · Deploy

The site is fully static: upload the `site/` folder (or Vite's `dist/`). No server code, no database.

## Options

| Host | Steps | Notes |
|------|-------|-------|
| **Netlify** | Drag the `site/` folder into app.netlify.com/drop | Free HTTPS, easiest |
| **Vercel** | `npx vercel site` (or connect the repo, output dir `site` / `dist`) | Good with the Vite version |
| **GitHub Pages** | Push, then Settings → Pages → deploy from branch, folder `/site` | Relative links already work in a sub-path |
| **Your AWS EC2 (nginx)** | `rsync -avz site/ user@server:/var/www/portfolio/` | See the config below |
| **S3 + CloudFront** | `aws s3 sync site/ s3://bucket --delete`, then invalidate | Set `Content-Type` correctly for `.js` |

### nginx example (EC2)

```nginx
server {
  server_name your-domain.com;
  root /var/www/portfolio;
  index index.html;
  location / { try_files $uri $uri/ =404; }
  location ~* \.(js|css|woff2|webp|png|glb)$ { expires 30d; add_header Cache-Control "public, immutable"; }
  location ~* \.html$ { expires -1; add_header Cache-Control "no-cache"; }
  gzip on; gzip_types text/css application/javascript image/svg+xml;
}
```
Then add HTTPS with `sudo certbot --nginx -d your-domain.com`.

> Cache HTML with `no-cache` and assets for a long time. After an update, people get new pages immediately, and unchanged JS and CSS still load from cache. With the Vite build, file names are hashed, so long caching is safe.

## Pre-launch checklist

**Content**
- [ ] Real projects, numbers, quotes and screenshots (doc 05)
- [ ] "Start a project" links work (Cal.com, mailto or a form)
- [ ] Résumé text is current, and you've decided whether to link a PDF download

**Quality**
- [ ] Tested on a real iPhone and a mid-range Android (doc 01)
- [ ] Reduced-motion mode (doc 07)
- [ ] Low-FPS quality tier (doc 07)
- [ ] All 7 pages load with no console errors

**SEO and sharing**
- [ ] Unique titles and descriptions, OG images, JSON-LD, sitemap.xml
- [ ] Custom domain + HTTPS
- [ ] Analytics events (doc 07)

**Navigation**
- [ ] Card → topic transition, Back → city (lands on the right finished building)
- [ ] Topic → topic links open at section 01
- [ ] Browser back/forward behave
