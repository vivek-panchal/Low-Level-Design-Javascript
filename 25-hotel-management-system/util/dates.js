export function parseDay(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error(`Invalid date: ${s}`);
  return s;
}

export function rangesOverlap(s1, e1, s2, e2) {
  return s1 <= e2 && s2 <= e1;
}

export function nightsInclusive(checkIn, checkOut) {
  const a = new Date(`${checkIn}T00:00:00Z`).getTime();
  const b = new Date(`${checkOut}T00:00:00Z`).getTime();
  if (b < a) throw new Error('checkout before checkin');
  return Math.max(1, Math.round((b - a) / (24 * 60 * 60 * 1000)));
}
