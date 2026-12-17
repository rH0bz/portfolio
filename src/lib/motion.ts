import { useSyncExternalStore } from 'react';

/* The visitor's "reduce motion" setting (OS / browser). With it on, decorative 3D loops freeze in their
   rest pose, celebration bursts are skipped, CSS animations stop and scripted scrolling jumps instead of
   gliding. The scroll-driven build itself stays: the visitor controls it. */

const QUERY = '(prefers-reduced-motion: reduce)';

/** Current value, for code outside React (event handlers, the render loop). */
export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches;

const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

/** React hook; updates live if the setting changes. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion, () => false);

/** 'smooth' unless the visitor asked for reduced motion. */
export const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth');
