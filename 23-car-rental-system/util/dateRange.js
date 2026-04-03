/**
 * Inclusive end date; YYYY-MM-DD compared lexicographically (valid for ISO dates).
 */
export function parseDay(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error(`Invalid date (use YYYY-MM-DD): ${s}`);
  return s;
}

export function daysInclusive(start, end) {
  const a = new Date(`${start}T00:00:00Z`).getTime();
  const b = new Date(`${end}T00:00:00Z`).getTime();
  if (b < a) throw new Error('end before start');
  return Math.floor((b - a) / (24 * 60 * 60 * 1000)) + 1;
}

/** @returns {boolean} ranges inclusive overlap */
export function rangesOverlap(s1, e1, s2, e2) {
  return s1 <= e2 && s2 <= e1;
}
