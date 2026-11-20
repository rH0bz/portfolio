/* sessionStorage flags that let the city <-> blueprint page transitions continue across page loads */
export type NavFlag = 'bp-arrive' | 'bp-return';

export function setFlag(k: NavFlag, on = true) {
  try {
    if (on) sessionStorage.setItem(k, '1');
    else sessionStorage.removeItem(k);
  } catch {}
}

/** Reads a flag and clears it. */
export function takeFlag(k: NavFlag) {
  try {
    const v = sessionStorage.getItem(k) === '1';
    sessionStorage.removeItem(k);
    return v;
  } catch {
    return false;
  }
}
