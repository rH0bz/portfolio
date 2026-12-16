import { safeFetch, type FetchResult } from './safeFetch';

/* Basic technical SEO checks on one page's HTML (+ the site's robots.txt and sitemap).
   Regex-based on purpose: no HTML parser dependency, and every check is a simple, explainable rule. */

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';
export interface Check { id: string; group: 'Page' | 'Indexing' | 'Social & schema' | 'Server'; label: string; status: CheckStatus; detail: string }

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(2).find((x) => x !== undefined)?.trim();
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const metaBy = (html: string, key: 'name' | 'property', value: string) =>
  tags(html, 'meta').find((t) => attr(t, key)?.toLowerCase() === value);
const decodeEntities = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const clip = (s: string, n = 90) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export function analyzeHtml(page: FetchResult): Check[] {
  const html = page.body;
  const headEnd = html.search(/<\/head>/i);
  const head = headEnd >= 0 ? html.slice(0, headEnd) : html.slice(0, 200_000);
  const out: Check[] = [];
  const add = (c: Check) => out.push(c);
  const final = new URL(page.url);

  // ---- server
  add({ id: 'https', group: 'Server', label: 'HTTPS', status: final.protocol === 'https:' ? 'pass' : 'fail',
    detail: final.protocol === 'https:' ? 'Served securely over HTTPS.' : 'The page is served over plain HTTP. Search engines and browsers flag this as not secure.' });
  add({ id: 'status', group: 'Server', label: 'Status code', status: page.status === 200 ? 'pass' : page.status < 400 ? 'warn' : 'fail',
    detail: `The page returned HTTP ${page.status}.` });
  add({ id: 'redirects', group: 'Server', label: 'Redirects', status: page.redirects.length <= 1 ? 'pass' : 'warn',
    detail: page.redirects.length === 0 ? 'No redirects.' : `${page.redirects.length} redirect${page.redirects.length > 1 ? 's' : ''} before the final URL${page.redirects.length > 1 ? ' — a chain slows the first visit; link straight to the final URL' : ''}.` });
  add({ id: 'ttfb', group: 'Server', label: 'Server response time', status: page.ttfbMs < 800 ? 'pass' : page.ttfbMs < 1800 ? 'warn' : 'fail',
    detail: `First byte in ${page.ttfbMs} ms from our server${page.ttfbMs >= 800 ? ' — aim for under 800 ms (caching, a CDN or better hosting help)' : ''}.` });

  // ---- page
  const titleRaw = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const title = titleRaw ? decodeEntities(titleRaw) : '';
  add({ id: 'title', group: 'Page', label: 'Title tag', status: !title ? 'fail' : title.length >= 30 && title.length <= 60 ? 'pass' : 'warn',
    detail: !title ? 'Missing <title>. It is the headline shown in search results.' : `“${clip(title)}” (${title.length} characters${title.length < 30 ? ' — a bit short; aim for 30–60' : title.length > 60 ? ' — may be cut off in results; aim for 30–60' : ''}).` });

  const desc = attr(metaBy(head, 'name', 'description') ?? '', 'content');
  const d = desc ? decodeEntities(desc) : '';
  add({ id: 'description', group: 'Page', label: 'Meta description', status: !d ? 'fail' : d.length >= 70 && d.length <= 160 ? 'pass' : 'warn',
    detail: !d ? 'Missing. Google may pick random page text for the search snippet.' : `${d.length} characters${d.length < 70 ? ' — short; aim for 70–160' : d.length > 160 ? ' — likely truncated; aim for 70–160' : ''}: “${clip(d)}”` });

  const h1s = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) ?? []).map((h) => decodeEntities(h.replace(/<[^>]+>/g, ' ')));
  add({ id: 'h1', group: 'Page', label: 'H1 heading', status: h1s.length === 1 ? 'pass' : h1s.length === 0 ? 'fail' : 'warn',
    detail: h1s.length === 0 ? 'No <h1> found. Each page should have one main heading.' : h1s.length === 1 ? `“${clip(h1s[0] || '(empty)')}”` : `${h1s.length} <h1> headings found — use one main heading per page.` });

  const viewport = metaBy(head, 'name', 'viewport');
  add({ id: 'viewport', group: 'Page', label: 'Mobile viewport', status: viewport ? 'pass' : 'fail',
    detail: viewport ? 'Viewport meta tag present.' : 'No viewport meta tag — the page won’t scale properly on phones.' });

  const lang = attr(html.match(/<html\b[^>]*>/i)?.[0] ?? '', 'lang');
  add({ id: 'lang', group: 'Page', label: 'Language', status: lang ? 'pass' : 'warn',
    detail: lang ? `<html lang="${lang}">` : 'No lang attribute on <html> — helps search engines and screen readers.' });

  const imgs = tags(html, 'img');
  const noAlt = imgs.filter((t) => attr(t, 'alt') === undefined).length;
  add({ id: 'alt', group: 'Page', label: 'Image alt text', status: noAlt === 0 ? 'pass' : noAlt <= 2 ? 'warn' : 'fail',
    detail: imgs.length === 0 ? 'No <img> tags in the HTML.' : noAlt === 0 ? `All ${imgs.length} images have alt text.` : `${noAlt} of ${imgs.length} images have no alt attribute.` });

  const icon = tags(head, 'link').some((t) => /\bicon\b/i.test(attr(t, 'rel') ?? ''));
  add({ id: 'favicon', group: 'Page', label: 'Favicon', status: icon ? 'pass' : 'warn', detail: icon ? 'Favicon linked.' : 'No favicon link found in <head>.' });

  // ---- indexing
  const robotsMeta = (attr(metaBy(head, 'name', 'robots') ?? '', 'content') ?? '').toLowerCase();
  const xRobots = String(page.headers['x-robots-tag'] ?? '').toLowerCase();
  const noindex = robotsMeta.includes('noindex') || xRobots.includes('noindex');
  add({ id: 'noindex', group: 'Indexing', label: 'Indexable', status: noindex ? 'fail' : 'pass',
    detail: noindex ? `The page tells search engines not to index it (${robotsMeta.includes('noindex') ? 'meta robots' : 'X-Robots-Tag header'}: noindex).` : 'No noindex directive — search engines may index this page.' });

  const canonTag = tags(head, 'link').find((t) => (attr(t, 'rel') ?? '').toLowerCase() === 'canonical');
  const canon = canonTag ? attr(canonTag, 'href') : undefined;
  let canonStatus: CheckStatus = canon ? 'pass' : 'warn';
  let canonDetail = canon ? `Points to ${clip(canon)}` : 'No canonical link — add one so duplicate URLs (with ?utm=…, trailing slashes…) consolidate.';
  if (canon) {
    try {
      const c = new URL(canon, page.url);
      if (c.host !== final.host) { canonStatus = 'warn'; canonDetail = `Points to another host (${c.host}) — make sure that is intended.`; }
    } catch { canonStatus = 'warn'; canonDetail = 'Canonical URL is not valid.'; }
  }
  add({ id: 'canonical', group: 'Indexing', label: 'Canonical URL', status: canonStatus, detail: canonDetail });

  // ---- social & schema
  const ogT = metaBy(head, 'property', 'og:title');
  const ogI = metaBy(head, 'property', 'og:image');
  add({ id: 'og', group: 'Social & schema', label: 'Open Graph', status: ogT && ogI ? 'pass' : ogT || ogI ? 'warn' : 'fail',
    detail: ogT && ogI ? 'og:title and og:image set — links get a proper preview card.' : `Missing ${[!ogT && 'og:title', !ogI && 'og:image'].filter(Boolean).join(' and ')} — shared links show a bare preview.` });

  const ld = (html.match(/<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ?? []);
  const types = new Set<string>();
  ld.forEach((s) => { for (const m of s.matchAll(/"@type"\s*:\s*"([^"]+)"/g)) types.add(m[1]); });
  add({ id: 'schema', group: 'Social & schema', label: 'Structured data', status: ld.length ? 'pass' : 'warn',
    detail: ld.length ? `JSON-LD found: ${[...types].slice(0, 6).join(', ') || 'unnamed type'}.` : 'No JSON-LD structured data — schema (Organization, Product, FAQ…) can earn rich results.' });

  return out;
}

/** robots.txt + sitemap for the site's origin. */
export async function siteChecks(origin: string): Promise<Check[]> {
  const out: Check[] = [];
  let sitemapUrl = `${origin}/sitemap.xml`;
  try {
    const r = await safeFetch(new URL('/robots.txt', origin), { timeoutMs: 6000, maxBytes: 300_000 });
    const ok = r.status === 200 && !/<html/i.test(r.body.slice(0, 500));
    let blocked = false;
    if (ok) {
      // Disallow: / inside the "User-agent: *" group
      const groups = r.body.split(/\n(?=\s*user-agent\s*:)/i);
      const star = groups.find((g) => /user-agent\s*:\s*\*/i.test(g));
      blocked = !!star && /^\s*disallow\s*:\s*\/\s*$/im.test(star);
      const sm = r.body.match(/^\s*sitemap\s*:\s*(\S+)/im)?.[1];
      if (sm) sitemapUrl = sm;
    }
    out.push({ id: 'robots', group: 'Indexing', label: 'robots.txt', status: !ok ? 'warn' : blocked ? 'fail' : 'pass',
      detail: !ok ? `No robots.txt found (HTTP ${r.status}).` : blocked ? 'robots.txt blocks all crawlers (Disallow: /).' : 'robots.txt found and allows crawling.' });
  } catch {
    out.push({ id: 'robots', group: 'Indexing', label: 'robots.txt', status: 'warn', detail: 'Couldn’t load robots.txt.' });
  }
  try {
    const r = await safeFetch(new URL(sitemapUrl, origin), { timeoutMs: 6000, maxBytes: 1_500_000 });
    const ok = r.status === 200 && /<(urlset|sitemapindex)\b/i.test(r.body);
    const n = (r.body.match(/<loc>/gi) ?? []).length;
    out.push({ id: 'sitemap', group: 'Indexing', label: 'XML sitemap', status: ok ? 'pass' : 'warn',
      detail: ok ? `${clip(r.url, 70)} — ${n} URL${n === 1 ? '' : 's'} listed.` : 'No XML sitemap found at /sitemap.xml or in robots.txt.' });
  } catch {
    out.push({ id: 'sitemap', group: 'Indexing', label: 'XML sitemap', status: 'warn', detail: 'No XML sitemap found at /sitemap.xml or in robots.txt.' });
  }
  return out;
}
