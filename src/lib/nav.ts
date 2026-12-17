/* sessionStorage flags that let the city <-> blueprint page transitions continue across page loads */
export type NavFlag = 'bp-arrive' | 'bp-return';

export function setFlag(k: NavFlag, on = true) {
  try {
    if (on) sessionStorage.setItem(k, '1');
    else sessionStorage.removeItem(k);
  } catch {}
}

/** sessionStorage key holding the topic name shown on the "Back to …" veil of the home page. */
export const RETURN_LABEL_KEY = 'bp-return-name';
export function setReturnLabel(name: string) {
  try { sessionStorage.setItem(RETURN_LABEL_KEY, name); } catch {}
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
