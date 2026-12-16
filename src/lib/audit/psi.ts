/* Google PageSpeed Insights API v5 — runs Lighthouse on Google's servers and returns lab scores plus
   real-user Core Web Vitals (Chrome UX Report) when the site has enough traffic.
   Docs: https://developers.google.com/speed/docs/insights/v5/get-started
   Without PSI_API_KEY the API still works but shares a small anonymous quota (expect "quota exceeded"). */

export type Strategy = 'mobile' | 'desktop';

export interface PsiSummary {
  scores: { id: string; label: string; score: number | null }[];
  lab: { id: string; label: string; value: string; score: number | null }[];
  field: { label: string; value: string; category: string }[] | null;
  fieldOverall: string | null;
  opportunities: { title: string; savings: string }[];
  failedSeo: string[];
  reportUrl: string;
}

const CATS: [string, string][] = [['performance', 'Performance'], ['seo', 'SEO'], ['accessibility', 'Accessibility'], ['best-practices', 'Best practices']];
const LAB: [string, string][] = [
  ['largest-contentful-paint', 'Largest Contentful Paint'], ['total-blocking-time', 'Total Blocking Time'],
  ['cumulative-layout-shift', 'Cumulative Layout Shift'], ['first-contentful-paint', 'First Contentful Paint'], ['speed-index', 'Speed Index'],
];
const FIELD: [string, string, (v: number) => string][] = [
  ['LARGEST_CONTENTFUL_PAINT_MS', 'LCP', (v) => `${(v / 1000).toFixed(1)} s`],
  ['INTERACTION_TO_NEXT_PAINT', 'INP', (v) => `${v} ms`],
  ['CUMULATIVE_LAYOUT_SHIFT_SCORE', 'CLS', (v) => (v / 100).toFixed(2)],
];

/* eslint-disable @typescript-eslint/no-explicit-any */
export const psiReportUrl = (url: string, strategy: Strategy) =>
  `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}&form_factor=${strategy}`;

export async function runPsi(url: string, strategy: Strategy, key?: string): Promise<PsiSummary> {
  const q = new URLSearchParams({ url, strategy });
  CATS.forEach(([c]) => q.append('category', c));
  if (key) q.set('key', key);
  let res: Response;
  try {
    res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, { signal: AbortSignal.timeout(55_000), cache: 'no-store' });
  } catch (e) {
    if ((e as Error).name === 'TimeoutError' || (e as Error).name === 'AbortError')
      throw new Error('Google’s speed test didn’t finish within a minute. Very heavy or constantly animated pages (3D, video, large sliders) can stall Lighthouse — try the full Google report instead.');
    throw new Error('Couldn’t reach Google’s speed test service.');
  }
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg: string = j?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 429 || /quota/i.test(msg)) throw new Error('Google’s free speed-test quota is used up right now. Please try again in a few minutes.');
    if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|NO_FCP|unable to process/i.test(msg)) throw new Error('Lighthouse couldn’t load that page (it may block bots, need a login, or be down).');
    throw new Error(`PageSpeed Insights error: ${msg.slice(0, 160)}`);
  }
  const lr = j.lighthouseResult ?? {};
  const audits = lr.audits ?? {};
  const le = j.loadingExperience;
  const hasField = le?.metrics && Object.keys(le.metrics).length > 0 && le.id !== undefined;

  const seoRefs: any[] = lr.categories?.seo?.auditRefs ?? [];
  return {
    scores: CATS.map(([id, label]) => ({ id, label, score: lr.categories?.[id]?.score == null ? null : Math.round(lr.categories[id].score * 100) })),
    lab: LAB.map(([id, label]) => ({ id, label, value: audits[id]?.displayValue ?? '—', score: audits[id]?.score ?? null })),
    field: hasField
      ? FIELD.filter(([k]) => le.metrics[k]).map(([k, label, fmt]) => ({ label, value: fmt(le.metrics[k].percentile), category: le.metrics[k].category }))
      : null,
    fieldOverall: hasField ? le.overall_category ?? null : null,
    opportunities: Object.values<any>(audits)
      .filter((a) => a?.details?.type === 'opportunity' && typeof a.score === 'number' && a.score < 0.9 && (a.details.overallSavingsMs ?? 0) > 100)
      .sort((a, b) => (b.details.overallSavingsMs ?? 0) - (a.details.overallSavingsMs ?? 0))
      .slice(0, 6)
      .map((a) => ({ title: a.title, savings: a.displayValue || `~${Math.round(a.details.overallSavingsMs)} ms` })),
    failedSeo: seoRefs.filter((r) => r.weight > 0 && audits[r.id]?.score === 0).map((r) => audits[r.id].title),
    reportUrl: psiReportUrl(url, strategy),
  };
}
