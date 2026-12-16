import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import zlib from 'node:zlib';

/* Server-side fetch of a visitor-supplied URL, hardened against SSRF:
   - http/https on default ports only
   - every hostname is resolved by our own lookup, which refuses private, loopback, link-local and
     cloud-metadata addresses — checked at connect time, so DNS rebinding can't swap in an internal IP
   - redirects are followed manually (max 5), each hop re-checked
   - hard timeout and a size cap on both the compressed and decompressed body */

export class FetchError extends Error {}

export interface FetchResult {
  url: string;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  redirects: string[];
  ttfbMs: number;
  totalMs: number;
  bytes: number;
}

function v4Private(ip: string) {
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19));
}

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) return v4Private(ip);
  const x = ip.toLowerCase();
  const mapped = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return v4Private(mapped[1]);
  return x === '::' || x === '::1' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe8') || x.startsWith('fe9') ||
    x.startsWith('fea') || x.startsWith('feb') || x.startsWith('ff') || x.startsWith('64:ff9b') || x.startsWith('2001:db8');
}

type LookupCb = (err: NodeJS.ErrnoException | null, address: string | dns.LookupAddress[], family?: number) => void;

function guardedLookup(hostname: string, options: dns.LookupOptions, cb: LookupCb) {
  dns.lookup(hostname, { ...options, all: true }, (err, addrs) => {
    if (err) return cb(err, '');
    const list = addrs as dns.LookupAddress[];
    if (!list.length || list.some((a) => isPrivateIp(a.address))) return cb(new FetchError('That address points to a private network.'), '');
    if (options.all) cb(null, list);
    else cb(null, list[0].address, list[0].family);
  });
}

export function normalizeUrl(input: string): URL {
  let s = input.trim();
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  let u: URL;
  try { u = new URL(s); } catch { throw new FetchError('That doesn’t look like a valid URL.'); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new FetchError('Only http and https URLs can be audited.');
  if (u.username || u.password) throw new FetchError('URLs with credentials can’t be audited.');
  if (u.port && u.port !== '80' && u.port !== '443') throw new FetchError('Only standard ports (80/443) can be audited.');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host) && isPrivateIp(host)) throw new FetchError('That address points to a private network.');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || !host.includes('.'))
    throw new FetchError('Enter a public website address, e.g. example.com.');
  u.hash = '';
  return u;
}

const UA = 'Mozilla/5.0 (compatible; RobsSiteAudit/1.0; basic technical SEO check)';

function once(u: URL, timeoutMs: number, maxBytes: number) {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; buf: Buffer; ttfb: number }>((resolve, reject) => {
    const t0 = Date.now();
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request(u, {
      method: 'GET',
      lookup: guardedLookup as unknown as typeof dns.lookup,
      headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'accept-encoding': 'gzip, deflate, br' },
      timeout: timeoutMs,
    }, (res) => {
      const ttfb = Date.now() - t0;
      const chunks: Buffer[] = [];
      let n = 0;
      res.on('data', (c: Buffer) => {
        n += c.length;
        if (n > maxBytes) { req.destroy(); resolve({ status: res.statusCode ?? 0, headers: res.headers, buf: Buffer.concat(chunks), ttfb }); return; }
        chunks.push(c);
      });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, buf: Buffer.concat(chunks), ttfb }));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new FetchError('The site took too long to respond.')));
    req.on('error', (e) => reject(e instanceof FetchError ? e : new FetchError(`Couldn’t reach the site (${(e as NodeJS.ErrnoException).code ?? e.message}).`)));
    req.end();
  });
}

function decode(buf: Buffer, enc: string | undefined, max: number): string {
  try {
    const o = { maxOutputLength: max };
    if (enc === 'gzip' || enc === 'x-gzip') return zlib.gunzipSync(buf, o).toString('utf8');
    if (enc === 'br') return zlib.brotliDecompressSync(buf, o).toString('utf8');
    if (enc === 'deflate') return zlib.inflateSync(buf, o).toString('utf8');
  } catch { /* truncated or too large: fall through to what we have */ }
  return buf.toString('utf8');
}

export async function safeFetch(start: URL, { timeoutMs = 9000, maxBytes = 2_000_000 } = {}): Promise<FetchResult> {
  const t0 = Date.now();
  const redirects: string[] = [];
  let u = start;
  for (let hop = 0; hop <= 5; hop++) {
    const r = await once(u, timeoutMs, maxBytes);
    if (r.status >= 300 && r.status < 400 && r.headers.location) {
      redirects.push(u.href);
      u = normalizeUrl(new URL(r.headers.location, u).href);
      continue;
    }
    const enc = String(r.headers['content-encoding'] ?? '').toLowerCase();
    return { url: u.href, status: r.status, headers: r.headers, body: decode(r.buf, enc, maxBytes * 3), redirects, ttfbMs: r.ttfb, totalMs: Date.now() - t0, bytes: r.buf.length };
  }
  throw new FetchError('Too many redirects.');
}
