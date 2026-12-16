import { analyzeHtml, siteChecks, type Check } from '@/lib/audit/checks';
import { psiReportUrl, runPsi, type PsiSummary, type Strategy } from '@/lib/audit/psi';
import { FetchError, normalizeUrl, safeFetch } from '@/lib/audit/safeFetch';

/* POST /api/audit  { url, strategy: 'mobile' | 'desktop' }
   Runs Google PageSpeed Insights (Lighthouse) and our own technical SEO checks in parallel.
   Set PSI_API_KEY in the environment (Vercel → Settings → Environment Variables) for a reliable quota. */

export const maxDuration = 60;

export interface AuditResponse {
  url: string;
  finalUrl?: string;
  strategy: Strategy;
  /** Google's own report page for this URL (also useful when our speed test failed) */
  reportUrl: string;
  psi: PsiSummary | null;
  psiError?: string;
  checks: Check[] | null;
  checksError?: string;
}

// Basic per-IP limit (per server instance — enough to stop casual abuse, not a determined attacker).
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const err = (status: number, error: string) => Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } });

export async function POST(request: Request) {
  let body: { url?: unknown; strategy?: unknown };
  try { body = await request.json(); } catch { return err(400, 'Invalid request.'); }
  if (typeof body.url !== 'string' || body.url.length > 2048) return err(400, 'Enter a website address.');
  const strategy: Strategy = body.strategy === 'desktop' ? 'desktop' : 'mobile';

  let target: URL;
  try { target = normalizeUrl(body.url); } catch (e) { return err(400, e instanceof FetchError ? e.message : 'Invalid URL.'); }

  // only real audits count toward the limit (rejected input costs nothing)
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
  if (limited(ip)) return err(429, 'Too many audits in a short time — please wait a few minutes.');

  const [psi, checks] = await Promise.allSettled([
    runPsi(target.href, strategy, process.env.PSI_API_KEY),
    (async () => {
      const page = await safeFetch(target);
      const isHtml = /html/i.test(String(page.headers['content-type'] ?? 'text/html'));
      if (!isHtml) throw new FetchError(`That URL returned ${page.headers['content-type']}, not an HTML page.`);
      const origin = new URL(page.url).origin;
      return { finalUrl: page.url, list: [...analyzeHtml(page), ...(await siteChecks(origin))] };
    })(),
  ]);

  const out: AuditResponse = {
    url: target.href,
    strategy,
    reportUrl: psiReportUrl(target.href, strategy),
    psi: psi.status === 'fulfilled' ? psi.value : null,
    psiError: psi.status === 'rejected' ? (psi.reason instanceof Error ? psi.reason.message : 'Speed test failed.') : undefined,
    checks: checks.status === 'fulfilled' ? checks.value.list : null,
    finalUrl: checks.status === 'fulfilled' ? checks.value.finalUrl : undefined,
    checksError: checks.status === 'rejected' ? (checks.reason instanceof FetchError ? checks.reason.message : 'Couldn’t load the page for the SEO checks.') : undefined,
  };
  if (!out.psi && !out.checks) return Response.json({ ...out, error: out.checksError ?? out.psiError }, { status: 502, headers: { 'cache-control': 'no-store' } });
  return Response.json(out, { headers: { 'cache-control': 'no-store' } });
}
