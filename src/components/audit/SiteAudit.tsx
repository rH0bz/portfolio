'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AuditResponse } from '@/app/api/audit/route';
import type { Check, CheckStatus } from '@/lib/audit/checks';
import { mailto } from '@/lib/site';
import { Trend } from './Trend';

/* "Free SEO audit" popup: Google Lighthouse scores (via PageSpeed Insights) + basic technical SEO checks.
   The work happens in /api/audit. */

const STEPS = ['Fetching your page…', 'Checking titles, headings and meta tags…', 'Reading robots.txt and the sitemap…',
  'Running Lighthouse on Google’s servers…', 'Measuring Core Web Vitals…', 'Pulling 6 months of real-user data…', 'Still testing — slow pages take longer…'];
const ICON: Record<CheckStatus, string> = { pass: '✓', warn: '!', fail: '✕', info: 'i' };
const tone = (s: number | null) => (s == null ? 'na' : s >= 90 ? 'good' : s >= 50 ? 'ok' : 'bad');
const cwvTone = (c: string) => (c === 'FAST' ? 'good' : c === 'AVERAGE' ? 'ok' : 'bad');

function Ring({ score, label }: { score: number | null; label: string }) {
  const C = 2 * Math.PI * 26;
  return (
    <div className={`ring ${tone(score)}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="26" className="bg" />
        <circle cx="32" cy="32" r="26" className="fg" strokeDasharray={`${((score ?? 0) / 100) * C} ${C}`} transform="rotate(-90 32 32)" />
      </svg>
      <b>{score ?? '—'}</b>
      <span>{label}</span>
    </div>
  );
}

function reportMail(r: AuditResponse) {
  const host = new URL(r.finalUrl ?? r.url).host;
  const lines = [
    `Hi Robin, I ran the free audit on ${r.finalUrl ?? r.url} (${r.strategy}) and would like help with:`, '',
    ...(r.psi ? [r.psi.scores.map((s) => `${s.label}: ${s.score ?? '—'}`).join(' · ')] : []),
    ...(r.checks ?? []).filter((c) => c.status === 'fail' || c.status === 'warn').map((c) => `- ${c.label}: ${c.detail}`),
  ];
  return `${mailto(`SEO audit: ${host}`)}&body=${encodeURIComponent(lines.join('\n').slice(0, 1800))}`;
}

export function SiteAudit({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [strategy, setStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [res, setRes] = useState<AuditResponse | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden'; // the page scroll drives the city: freeze it while the popup is open
    const t = setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', onKey);
    return () => { html.style.overflow = prev; clearTimeout(t); removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const iv = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 4500);
    return () => clearInterval(iv);
  }, [busy]);

  useEffect(() => () => ctrl.current?.abort(), []);

  async function run(e: FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    ctrl.current?.abort();
    const c = (ctrl.current = new AbortController());
    setBusy(true); setError(''); setRes(null);
    try {
      const r = await fetch('/api/audit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, strategy }), signal: c.signal });
      const j = await r.json().catch(() => ({ error: 'The audit service returned an unexpected response.' }));
      if (!r.ok && !j.checks && !j.psi && !j.trend) setError(j.error ?? 'The audit failed. Please try again.');
      else setRes(j);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError('Couldn’t reach the audit service. Check your connection and try again.');
    } finally {
      if (ctrl.current === c) setBusy(false);
    }
  }

  const checks = res?.checks ?? [];
  const count = (s: CheckStatus) => checks.filter((c) => c.status === s).length;
  const groups = [...new Set(checks.map((c) => c.group))];

  return (
    <div className={`ui modal audit${open ? ' show' : ''}`} inert={!open} role="dialog" aria-modal="true" aria-label="Free SEO audit"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <article className="sheet">
        <button className="ax" onClick={onClose} aria-label="Close">×</button>
        <div className="akick">Free tool</div>
        <h2 className="title">Website SEO &amp; speed audit</h2>
        <p className="alead">Runs Google Lighthouse plus a basic technical SEO check on any public page. Takes about 20–40 seconds.</p>

        <form className="aform" onSubmit={run}>
          <input ref={input} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourwebsite.com" inputMode="url"
            autoComplete="url" spellCheck={false} aria-label="Website address" disabled={busy} />
          <div className="seg" role="radiogroup" aria-label="Device">
            {(['mobile', 'desktop'] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={strategy === s} className={strategy === s ? 'on' : ''} onClick={() => setStrategy(s)} disabled={busy}>
                {s === 'mobile' ? 'Mobile' : 'Desktop'}
              </button>
            ))}
          </div>
          <button className="btn primary" type="submit" disabled={busy || !url.trim()}>{busy ? 'Auditing…' : 'Run audit'}</button>
        </form>

        {busy && (
          <div className="aload" aria-live="polite"><div className="abar"><i /></div><p>{STEPS[step]}</p></div>
        )}
        {error && <div className="aerr" role="alert">{error}</div>}

        {res && (
          <div className="ares" aria-live="polite">
            <div className="ahead">
              <span>Results for <b>{res.finalUrl ?? res.url}</b> · {res.strategy === 'mobile' ? 'Mobile' : 'Desktop'}</span>
              <a href={res.reportUrl} target="_blank" rel="noopener noreferrer">Full Google report ↗</a>
            </div>

            {res.psi ? (
              <>
                <div className="rings">{res.psi.scores.map((s) => <Ring key={s.id} score={s.score} label={s.label} />)}</div>
                <h3>Core Web Vitals {res.psi.fieldOverall && <em className={cwvTone(res.psi.fieldOverall)}>{res.psi.fieldOverall === 'FAST' ? 'Passed' : 'Needs work'}</em>}</h3>
                {res.psi.field ? (
                  <div className="cwv">
                    {res.psi.field.map((f) => <div key={f.label} className={cwvTone(f.category)}><small>{f.label} · real users</small><b>{f.value}</b></div>)}
                  </div>
                ) : <p className="anote">Not enough real-user data from Chrome for this site yet — lab measurements below.</p>}
                <div className="lab">
                  {res.psi.lab.map((m) => <div key={m.id}><small>{m.label}</small><b className={tone(m.score == null ? null : m.score * 100)}>{m.value}</b></div>)}
                </div>
                {res.psi.opportunities.length > 0 && (
                  <>
                    <h3>Biggest speed wins</h3>
                    <ul className="opps">{res.psi.opportunities.map((o) => <li key={o.title}><span>{o.title}</span><b>{o.savings}</b></li>)}</ul>
                  </>
                )}
              </>
            ) : (
              <div className="aerr soft">Speed test unavailable: {res.psiError}</div>
            )}

            {res.trendOn && (
              <>
                <h3>Real-user trend <span className="hint">last 6 months</span></h3>
                {res.trend ? <Trend trend={res.trend} />
                  : res.trendError ? <div className="aerr soft">{res.trendError}</div>
                  : <p className="anote">Chrome doesn’t publish real-user data for this site yet: it needs a steady flow of visits first. The lab results above still apply.</p>}
              </>
            )}

            {res.checks ? (
              <>
                <h3>Technical SEO <span className="sum"><i className="pass">{count('pass')} passed</i><i className="warn">{count('warn')} to improve</i><i className="fail">{count('fail')} {count('fail') === 1 ? 'issue' : 'issues'}</i></span></h3>
                {groups.map((g) => (
                  <div key={g} className="cgroup">
                    <h4>{g}</h4>
                    <ul className="checks">
                      {checks.filter((c) => c.group === g).map((c: Check) => (
                        <li key={c.id} className={c.status}><i>{ICON[c.status]}</i><div><b>{c.label}</b><span>{c.detail}</span></div></li>
                      ))}
                    </ul>
                  </div>
                ))}
                {res.psi && res.psi.failedSeo.length > 0 && (
                  <>
                    <h4 className="lh">Also flagged by Lighthouse</h4>
                    <ul className="checks">{res.psi.failedSeo.map((t) => <li key={t} className="fail"><i>✕</i><div><b>{t}</b></div></li>)}</ul>
                  </>
                )}
              </>
            ) : (
              <div className="aerr soft">SEO checks unavailable: {res.checksError}</div>
            )}

            <div className="acta">
              <div><b>Want help fixing these?</b><span>Send me this report and I’ll reply with what to fix first.</span></div>
              <a className="btn primary" href={reportMail(res)}>Email me this report</a>
            </div>
            <p className="anote">Checks the single page you entered — not a full-site crawl, and no keyword or backlink data. Lighthouse scores vary a little between runs.</p>
          </div>
        )}
      </article>
    </div>
  );
}
