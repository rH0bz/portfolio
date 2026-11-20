import { Fragment, type MouseEvent, type ReactNode } from 'react';
import { TOPICS, type Section, type Topic } from '@/content/topics';

/** Renders "Text <em>highlight</em>" titles without innerHTML. */
export function richTitle(title: string): ReactNode {
  return title.split(/(<em>.*?<\/em>)/g).filter(Boolean).map((part, i) => {
    const m = part.match(/^<em>(.*)<\/em>$/);
    return m ? <em key={i}>{m[1]}</em> : <Fragment key={i}>{part}</Fragment>;
  });
}

/** Placeholder "screenshot" drawn as a blueprint (swap for a real image later). */
function mockSvg(kind: Topic['mock'], a: string, s: string) {
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const head = '<rect width="400" height="220" rx="10" fill="#f3f7fb"/><rect width="400" height="26" rx="10" fill="#fff"/><circle cx="16" cy="13" r="4" fill="#ff6b6b"/><circle cx="30" cy="13" r="4" fill="#ffc83d"/><circle cx="44" cy="13" r="4" fill="#2fbf71"/><rect x="70" y="8" width="180" height="10" rx="5" fill="#e6edf5"/>';
  let body = '';
  if (kind === 'shop') {
    body = range(4).map((i) => `<rect x="${20 + i * 95}" y="44" width="80" height="80" rx="8" fill="${s}"/><circle cx="${60 + i * 95}" cy="84" r="20" fill="${a}" opacity=".85"/><rect x="${20 + i * 95}" y="132" width="60" height="8" rx="4" fill="#c7d4e2"/><rect x="${20 + i * 95}" y="146" width="36" height="8" rx="4" fill="${a}"/>`).join('');
    body += `<rect x="20" y="172" width="360" height="32" rx="8" fill="#fff"/><rect x="290" y="179" width="80" height="18" rx="9" fill="${a}"/><rect x="32" y="184" width="120" height="8" rx="4" fill="#c7d4e2"/>`;
  } else if (kind === 'dashboard') {
    const bars = [40, 70, 55, 95, 120].map((h, i) => `<rect x="${230 + i * 28}" y="${170 - h}" width="18" height="${h}" rx="4" fill="${i === 4 ? a : '#c7d4e2'}"/>`).join('');
    body = '<rect x="12" y="38" width="70" height="172" rx="8" fill="#fff"/>' + range(6).map((i) => `<rect x="22" y="${52 + i * 22}" width="50" height="8" rx="4" fill="${i === 1 ? a : '#dfe7f0'}"/>`).join('');
    body += range(3).map((i) => `<rect x="${94 + i * 100}" y="38" width="90" height="46" rx="8" fill="#fff"/><rect x="${104 + i * 100}" y="48" width="40" height="8" rx="4" fill="#c7d4e2"/><rect x="${104 + i * 100}" y="62" width="60" height="12" rx="4" fill="${i === 0 ? a : '#8ea6bd'}"/>`).join('');
    body += `<rect x="94" y="94" width="120" height="116" rx="8" fill="#fff"/><circle cx="154" cy="152" r="34" fill="none" stroke="#dfe7f0" stroke-width="14"/><circle cx="154" cy="152" r="34" fill="none" stroke="${a}" stroke-width="14" stroke-dasharray="140 214" transform="rotate(-90 154 152)"/><rect x="222" y="94" width="168" height="116" rx="8" fill="#fff"/>` + bars;
  } else {
    body = `<rect x="20" y="40" width="200" height="14" rx="7" fill="#1f3347"/><rect x="20" y="62" width="150" height="14" rx="7" fill="${a}"/><rect x="20" y="88" width="180" height="8" rx="4" fill="#c7d4e2"/><rect x="20" y="102" width="140" height="8" rx="4" fill="#c7d4e2"/><rect x="20" y="122" width="80" height="22" rx="11" fill="${a}"/><rect x="240" y="40" width="140" height="104" rx="10" fill="${s}"/><circle cx="310" cy="92" r="30" fill="${a}" opacity=".8"/>`;
    body += range(3).map((i) => `<rect x="${20 + i * 122}" y="158" width="112" height="50" rx="8" fill="#fff"/><rect x="${30 + i * 122}" y="170" width="24" height="24" rx="6" fill="${s}"/><rect x="${62 + i * 122}" y="172" width="60" height="8" rx="4" fill="#c7d4e2"/><rect x="${62 + i * 122}" y="186" width="40" height="8" rx="4" fill="#dfe7f0"/>`).join('');
  }
  // turn the coloured mock into white line art
  let svg = (head + body).replaceAll(`fill="${a}"`, 'fill="rgba(255,255,255,.22)"').replaceAll(`stroke="${a}"`, 'stroke="#fff"');
  svg = svg.replace(/fill="#[0-9a-fA-F]{3,6}"/g, 'fill="none"').replaceAll('stroke="#dfe7f0"', 'stroke="rgba(255,255,255,.35)"');
  svg = svg.replaceAll('<rect ', '<rect stroke="#fff" stroke-width="1.2" ').replaceAll('<circle ', '<circle stroke="#fff" stroke-width="1.2" ');
  return `<svg viewBox="0 0 400 220" role="img" aria-label="Placeholder screenshot (blueprint)">${svg}</svg>`;
}

interface PanelProps {
  t: Topic;
  s: Section;
  show: boolean;
  goTo: (i: number) => void;
  nav: (href: string) => (e: MouseEvent) => void;
  last: number;
}

export function Panel({ t, s, show, goTo, nav, last }: PanelProps) {
  const H = s.kind === 'intro' ? 'h1' : 'h2';
  const go = (i: number) => (e: MouseEvent) => { e.preventDefault(); goTo(i); };
  return (
    <section className={`panel${show ? ' show' : ''}`} data-label={s.label}>
      <div className="kick">{s.kick}</div>
      <H>{richTitle(s.title)}</H>
      <p>{s.text}</p>
      {s.kind === 'intro' && (
        <>
          <div className="stats">
            {s.stats.map(([v, l]) => <div key={l} className="stat box"><b>{v}</b><small>{l}</small></div>)}
          </div>
          <div className="row">
            <a className="btn primary" href="#" onClick={go(last)}>Start a project</a>
            <a className="btn" href="#" onClick={go(1)}>See how it works →</a>
          </div>
        </>
      )}
      {s.kind === 'features' && (
        <div className="feats">
          {s.feats.map(([e, a, b], n) => (
            <div key={a} className="feat box"><em>0{n + 1}</em><span>{e}</span><b>{a}</b><small>{b}</small></div>
          ))}
        </div>
      )}
      {s.kind === 'image' && (
        <figure className="shot box">
          <div dangerouslySetInnerHTML={{ __html: mockSvg(t.mock, t.accent, t.soft) }} />
          <figcaption>{s.caption}</figcaption>
        </figure>
      )}
      {s.kind === 'stats' && (
        <>
          <div className="stats big">
            {s.stats.map(([v, l]) => <div key={l} className="stat box"><b>{v}</b><small>{l}</small></div>)}
          </div>
          <div className="quote box">
            <div className="av">{s.quote[1][0]}</div>
            <div><q>“{s.quote[0]}”</q><small>{s.quote[1]} — {s.quote[2]}</small></div>
          </div>
        </>
      )}
      {s.kind === 'cta' && (
        <>
          <div className="row">
            <a className="btn primary" href="#" onClick={(e) => e.preventDefault()}>Start a project</a>
            <a className="btn" href={`/#${t.back}`} onClick={nav(`/#${t.back}`)}>← Back to the city</a>
          </div>
          <div className="others">
            {TOPICS.filter((o) => o.slug !== t.slug).map((o) => (
              <a key={o.slug} className="box" href={`/${o.slug}`} onClick={nav(`/${o.slug}`)}>
                <i style={{ background: o.accent }} />
                {o.name}
              </a>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
