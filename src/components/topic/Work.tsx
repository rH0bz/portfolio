'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Topic, WorkItem } from '@/content/schema';
import { projectArt, type ArtView } from './projectArt';

const VIEWS: [ArtView, string][] = [['home', 'Home'], ['inner', 'Inner page'], ['mobile', 'Mobile']];

/** Preview image: the real screenshot for this view when uploaded, otherwise the generated illustration. */
function Art({ w, t, view, sizes }: { w: WorkItem; t: Topic; view: ArtView; sizes: string }) {
  const shot = w.shots?.[view];
  if (shot) return <Image className={`shot ${view}`} src={shot.src} alt={shot.alt} fill sizes={sizes} />;
  return <div className="art" dangerouslySetInnerHTML={{ __html: projectArt(w.art, view, t.accent, t.soft, w.dark, `${w.title} preview`) }} />;
}

const ext = (href: string) => (href.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' });

/** Row of project cards along the bottom of the screen, shown while the "Work" section is active. */
export function WorkTray({ t, items, show, onOpen }: { t: Topic; items: WorkItem[]; show: boolean; onOpen: (i: number) => void }) {
  return (
    <div className={`ui works${show ? ' show' : ''}`} inert={!show}>
      <div className="works-h">
        <b>{t.name}</b> · {items.length} projects
        {items.some((w) => w.sample) && <span>Sample data · replace before sharing</span>}
      </div>
      <div className="works-row">
        {items.map((w, i) => (
          <article key={w.title} className="wcard" onClick={() => onOpen(i)}>
            <div className={`wimg${w.dark ? ' dark' : ''}`}>
              <Art w={w} t={t} view="home" sizes="300px" />
              <span className="wtag"><i />{w.platform}</span>
              <span className="wyear">{w.year ?? (w.sample ? 'Sample' : '')}</span>
            </div>
            <div className="wbody">
              <h3>{w.title}</h3>
              <div className="wmeta">{w.type} · {w.stack[0]}</div>
              <p>{w.summary}</p>
              <div className="wfoot">
                {w.live && <a className="wbtn live" href={w.live} {...ext(w.live)} onClick={(e) => e.stopPropagation()}>Live ↗</a>}
                <button className="wbtn link" onClick={(e) => { e.stopPropagation(); onOpen(i); }}>Details →</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** Project detail popup (opened from a card). */
export function ProjectModal({ t, items, index, onClose, onGo }: {
  t: Topic; items: WorkItem[]; index: number | null; onClose: () => void; onGo: (i: number) => void;
}) {
  const [view, setView] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const w = open ? items[index] : null;

  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => setView(0), [index]);
  // remember what opened the popup and give focus back to it on close (declared first: runs before the focus move below)
  useEffect(() => {
    if (open) { openerRef.current = document.activeElement as HTMLElement | null; return; }
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden'; // the page scroll drives the 3D scene: freeze it while the popup is open
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onGo((index! + 1) % items.length);
      if (e.key === 'ArrowLeft') onGo((index! - 1 + items.length) % items.length);
    };
    addEventListener('keydown', onKey);
    return () => { html.style.overflow = prev; removeEventListener('keydown', onKey); };
  }, [open, index, items.length, onClose, onGo]);

  if (!w || index === null) return <div className="pm" aria-hidden="true" />;
  const prevI = (index - 1 + items.length) % items.length;
  const nextI = (index + 1) % items.length;

  return (
    <div className="pm show" role="dialog" aria-modal="true" aria-label={w.title} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pm-sheet">
        <button ref={closeRef} className="pm-x" onClick={onClose} aria-label="Close">×</button>
        <div className="pm-media">
          <div className={`pm-main${w.dark ? ' dark' : ''}`}><Art w={w} t={t} view={VIEWS[view][0]} sizes="(max-width: 820px) 100vw, 640px" /></div>
          <div className="pm-thumbs">
            {VIEWS.map(([v, label], i) => (
              <button key={v} className={i === view ? 'on' : ''} onClick={() => setView(i)} aria-label={label}>
                <div className={w.dark ? 'dark' : ''}><Art w={w} t={t} view={v} sizes="200px" /></div>
                <span>{label}</span>
              </button>
            ))}
          </div>
          {!Object.values(w.shots ?? {}).some(Boolean) && <p className="pm-note">Preview images are generated illustrations — real screenshots coming soon.</p>}
        </div>
        <div className="pm-info">
          <span className="pm-tag"><i />{w.platform} · {t.name}</span>
          <h2>{w.title}</h2>
          <div className="pm-client">{w.client ?? (w.sample ? 'Client name · placeholder' : '')}</div>
          <p>{w.description ?? w.summary}</p>
          <div className="pm-grid">
            <div><small>Type</small><b>{w.type}</b></div>
            <div><small>Year</small><b>{w.year ?? '—'}</b></div>
            <div><small>Platform</small><b>{w.platform}</b></div>
          </div>
          {(w.live || w.caseStudy) ? (
            <div className="pm-row">
              {w.live && <a className="pm-btn primary" href={w.live} {...ext(w.live)}>Visit live site ↗</a>}
              {w.caseStudy && <a className="pm-btn" href={w.caseStudy} {...ext(w.caseStudy)}>Case study ↗</a>}
            </div>
          ) : (
            <div className="pm-row"><span className="pm-btn muted">Links coming soon</span></div>
          )}
          <h4>Skills applied</h4>
          <div className="pm-chips skills">{w.skills.map((x) => <span key={x}>{x}</span>)}</div>
          <h4>Stack</h4>
          <div className="pm-chips">{w.stack.map((x) => <span key={x}>{x}</span>)}</div>
          {items.length > 1 && (
            <nav className="pm-nav">
              <button onClick={() => onGo(prevI)}>← {items[prevI].title}</button>
              <button onClick={() => onGo(nextI)}>{items[nextI].title} →</button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
