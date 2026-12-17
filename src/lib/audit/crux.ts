/* Chrome UX Report (CrUX) History API: how real Chrome visitors experienced a page (or its whole site)
   week by week over the last ~6 months.
   Docs: https://developer.chrome.com/docs/crux/history-api

   Free only, on purpose:
   - The CrUX API has no paid tier: past Google's quota (about 150 requests a minute per project) it refuses
     requests (429), it never bills. We still stop well before that with our own budget below, so visitors
     get a clear "busy" message instead of an error.
   - Results are cached: the data only changes once a week (Mondays), so a repeat audit costs nothing.
   - Use a key restricted to "Chrome UX Report API" only (CRUX_API_KEY), so a leaked key can't be used
     for anything billable. Falls back to PSI_API_KEY if that key also allows CrUX. */

export type FormFactor = 'PHONE' | 'DESKTOP';

export interface CruxMetric {
  id: string;
  label: string;
  /** p75 per week, oldest first; null = not enough data that week */
  p75s: (number | null)[];
  unit: 'ms' | '';
  /** Google's thresholds: <= good is "good", > poor is "poor" */
  good: number;
  poor: number;
}

export interface CruxTrend {
  /** "page" = data for this exact URL, "site" = the whole origin (when the page alone has too little traffic) */
  scope: 'page' | 'site';
  key: string;
  formFactor: FormFactor;
  /** last day of each weekly period, ISO date, oldest first */
  weeks: string[];
  metrics: CruxMetric[];
}

const METRICS: [id: string, label: string, unit: CruxMetric['unit'], good: number, poor: number][] = [
  ['largest_contentful_paint', 'Largest Contentful Paint', 'ms', 2500, 4000],
  ['interaction_to_next_paint', 'Interaction to Next Paint', 'ms', 200, 500],
  ['cumulative_layout_shift', 'Cumulative Layout Shift', '', 0.1, 0.25],
  ['first_contentful_paint', 'First Contentful Paint', 'ms', 1800, 3000],
  ['experimental_time_to_first_byte', 'Time to First Byte', 'ms', 800, 1800],
];
const PERIODS = 25; // ~6 months, the API default

/* ---- free-quota guard: a hard cap on calls to Google, well under the ~150/minute project quota ---- */
const BUDGET_PER_MIN = 60;
const calls: number[] = [];
function takeBudget() {
  const now = Date.now();
  while (calls.length && now - calls[0] > 60_000) calls.shift();
  if (calls.length >= BUDGET_PER_MIN) return false;
  calls.push(now);
  return true;
}

/* ---- cache: the data changes weekly, so 12 hours is plenty fresh (null = "no data", cached too) ---- */
const TTL = 12 * 3600_000;
const cache = new Map<string, { at: number; v: CruxTrend | null }>();
function cached(k: string) {
  const hit = cache.get(k);
  if (hit && Date.now() - hit.at < TTL) return hit;
  if (hit) cache.delete(k);
  return undefined;
}
function store(k: string, v: CruxTrend | null) {
  if (cache.size > 1000) cache.clear();
  cache.set(k, { at: Date.now(), v });
}

export class CruxError extends Error {}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function query(body: Record<string, unknown>, key: string): Promise<any | null> {
  if (!takeBudget()) throw new CruxError('The real-user trend is busy right now (it stays within Google’s free limit). Try again in a minute.');
  let res: Response;
  try {
    res = await fetch(`https://chromeuxreport.googleapis.com/v1/records:queryHistoryRecord?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
      cache: 'no-store',
    });
  } catch {
    throw new CruxError('Couldn’t reach Google’s Chrome UX Report.');
  }
  if (res.status === 404) return null; // not enough real-user traffic
  if (res.status === 429) throw new CruxError('The real-user trend is busy right now (free limit reached). Try again in a minute.');
  if (res.status === 400 || res.status === 403) {
    console.warn(`[crux] Google refused the key (HTTP ${res.status}): enable "Chrome UX Report API" in the key's Google Cloud project and allow it on the key (CRUX_API_KEY).`);
    throw new CruxError('The real-user trend isn’t set up on this site yet.');
  }
  if (!res.ok) throw new CruxError('The real-user trend isn’t available right now.');
  return res.json();
}

const iso = (d: { year: number; month: number; day: number }) =>
  `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;

function parse(j: any, scope: CruxTrend['scope'], key: string, formFactor: FormFactor): CruxTrend | null {
  const rec = j?.record;
  const periods: any[] = j?.record?.collectionPeriods ?? [];
  if (!rec?.metrics || !periods.length) return null;
  const metrics = METRICS.flatMap(([id, label, unit, good, poor]) => {
    const raw: unknown[] | undefined = rec.metrics[id]?.percentilesTimeseries?.p75s;
    if (!raw) return [];
    const p75s = raw.map((v) => (v == null || v === 'NaN' ? null : Number(v))).map((v) => (v != null && Number.isFinite(v) ? v : null));
    return p75s.some((v) => v != null) ? [{ id, label, unit, good, poor, p75s }] : [];
  });
  if (!metrics.length) return null;
  return { scope, key, formFactor, weeks: periods.map((p) => iso(p.lastDate)), metrics };
}

/** Weekly real-user trend for the page, or for its whole site when the page alone has too little traffic.
 *  Resolves null when Chrome has no public data for either. */
export async function runCruxHistory(pageUrl: string, formFactor: FormFactor, key?: string): Promise<CruxTrend | null> {
  if (!key) throw new CruxError('The real-user trend isn’t set up on this site yet.');
  const u = new URL(pageUrl);
  u.hash = '';
  const page = u.href;
  const origin = u.origin;

  for (const [scope, target] of [['page', page], ['site', origin]] as const) {
    const ck = `${formFactor}|${scope}|${target}`;
    const hit = cached(ck);
    if (hit) {
      if (hit.v) return hit.v;
      continue;
    }
    const j = await query({ [scope === 'page' ? 'url' : 'origin']: target, formFactor, metrics: METRICS.map((m) => m[0]), collectionPeriodCount: PERIODS }, key);
    const v = j ? parse(j, scope, target, formFactor) : null;
    store(ck, v);
    if (v) return v;
  }
  return null;
}
