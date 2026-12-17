/** Keystatic's saved shape → ours: blank optional fields ("" / null) are dropped, and topic sections
    stored as { discriminant, value } become { kind, ...value }. Hand-written JSON passes through unchanged. */
export function fromEditor(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(fromEditor);
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.discriminant === 'string' && o.value && typeof o.value === 'object' && Object.keys(o).length === 2)
      return { kind: o.discriminant, ...(fromEditor(o.value) as object) };
    return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== '' && x !== null).map(([k, x]) => [k, fromEditor(x)]));
  }
  return v;
}
