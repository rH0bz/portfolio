'use client';

/* Real-user Core Web Vitals trend (CrUX History): one small line chart per metric over ~6 months.
   Google's good / needs improvement / poor zones sit behind the line, and the current value carries
   its rating as a word (never colour alone). Hover or tap a chart for that week's value. */

import { useState, type PointerEvent } from 'react';
import type { CruxMetric, CruxTrend } from '@/lib/audit/crux';

const W = 300;
const H = 84;
const PAD = 4;

type Rating = 'good' | 'ok' | 'bad';
const RATING: Record<Rating, string> = { good: 'Good', ok: 'Needs improvement', bad: 'Poor' };
const rate = (m: CruxMetric, v: number): Rating => (v <= m.good ? 'good' : v <= m.poor ? 'ok' : 'bad');

export const fmtMetric = (m: CruxMetric, v: number) =>
  m.unit === '' ? v.toFixed(2) : v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v)} ms`;

const fmtWeek = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Chart({ m, weeks }: { m: CruxMetric; weeks: string[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const vals = m.p75s.filter((v): v is number => v != null);
  const top = Math.max(m.poor * 1.2, ...vals.map((v) => v * 1.1));
  const n = m.p75s.length;
  const x = (i: number) => (n < 2 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => PAD + (1 - Math.min(v, top) / top) * (H - PAD * 2);

  // the line, broken where a week had too little data
  let d = '';
  let pen = false;
  m.p75s.forEach((v, i) => {
    if (v == null) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    pen = true;
  });

  const lastI = m.p75s.reduce<number>((a, v, i) => (v != null ? i : a), -1);
  const firstI = m.p75s.findIndex((v) => v != null);
  const last = m.p75s[lastI] as number;
  const first = m.p75s[firstI] as number;
  const change = first > 0 && lastI > firstI ? (last - first) / first : 0;
  const shown = hover != null && m.p75s[hover] != null ? hover : lastI;
  const sv = m.p75s[shown] as number;

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <figure className="tchart">
      <figcaption>
        <small>{m.label}</small>
        <span className="tnow">
          <b className={rate(m, sv)}>{fmtMetric(m, sv)}</b>
          <em className={rate(m, sv)}>{RATING[rate(m, sv)]}</em>
        </span>
        <span className="tsub">
          {shown === lastI
            ? Math.abs(change) < 0.03 ? 'Steady over 6 months' : `${change < 0 ? '↓' : '↑'} ${Math.round(Math.abs(change) * 100)}% vs 6 months ago${change < 0 ? ' (better)' : ' (worse)'}`
            : `Week ending ${fmtWeek(weeks[shown])}`}
        </span>
      </figcaption>
      <div className="tplot">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" onPointerMove={onMove} onPointerLeave={() => setHover(null)}
        aria-label={`${m.label}, 75th percentile of real visits, from ${fmtMetric(m, first)} to ${fmtMetric(m, last)} over ${n} weeks`}>
        <rect className="zbad" x="0" y="0" width={W} height={y(m.poor)} />
        <rect className="zok" x="0" y={y(m.poor)} width={W} height={y(m.good) - y(m.poor)} />
        <rect className="zgood" x="0" y={y(m.good)} width={W} height={H - y(m.good)} />
        <path d={d} className="tline" vectorEffect="non-scaling-stroke" />
        {hover != null && m.p75s[hover] != null && (
          <line className="tcross" x1={x(hover)} x2={x(hover)} y1="0" y2={H} vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {/* the marker is HTML so it stays round on a stretched chart */}
      <i className="tdot" style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(sv) / H) * 100}%` }} />
      </div>
    </figure>
  );
}

export function Trend({ trend }: { trend: CruxTrend }) {
  const { weeks } = trend;
  return (
    <div className="trend">
      <p className="anote">
        75th percentile of real Chrome visits on {trend.formFactor === 'PHONE' ? 'phones' : 'desktops'}, week by week from{' '}
        {fmtWeek(weeks[0])} to {fmtWeek(weeks[weeks.length - 1])}
        {trend.scope === 'site' ? ' — for the whole site, as this page alone has too few visits.' : ' — for this page.'}
      </p>
      <div className="tgrid">{trend.metrics.map((m) => <Chart key={m.id} m={m} weeks={weeks} />)}</div>
      <p className="tkey">
        <span><i className="zgood" />Good</span><span><i className="zok" />Needs improvement</span><span><i className="zbad" />Poor</span>
        <span>Source: Chrome UX Report (Google)</span>
      </p>
      <details className="ttable">
        <summary>Show as a table</summary>
        <div className="tscroll">
          <table>
            <thead><tr><th>Week ending</th>{trend.metrics.map((m) => <th key={m.id}>{m.label}</th>)}</tr></thead>
            <tbody>
              {weeks.map((w, i) => (
                <tr key={w}><td>{fmtWeek(w)}</td>{trend.metrics.map((m) => <td key={m.id}>{m.p75s[i] == null ? '—' : fmtMetric(m, m.p75s[i] as number)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
