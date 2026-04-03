/**
 * Ordinal levels: higher number = more severe. Filter: log if level >= minLevel.
 * Aligns with common frameworks (DEBUG … FATAL).
 */
export const LogLevel = Object.freeze({
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  WARNING: 2,
  ERROR: 3,
  FATAL: 4,
});

const VALUE_TO_NAME = new Map([
  [0, 'DEBUG'],
  [1, 'INFO'],
  [2, 'WARN'],
  [3, 'ERROR'],
  [4, 'FATAL'],
]);

/**
 * @param {number} level
 */
export function logLevelName(level) {
  return VALUE_TO_NAME.get(level) ?? `LEVEL(${level})`;
}

/**
 * @param {string} s
 * @returns {number | null}
 */
export function parseLogLevel(s) {
  const key = String(s).trim().toUpperCase();
  if (key === 'WARNING') return LogLevel.WARN;
  if (key in LogLevel && key !== 'WARNING') return /** @type {any} */ (LogLevel)[key];
  return null;
}
