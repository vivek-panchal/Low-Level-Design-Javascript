/** Cardinal directions at the intersection — matches TypeScript `DirectionEnum`. */
export const Direction = Object.freeze({
  NORTH: 'NORTH',
  SOUTH: 'SOUTH',
  EAST: 'EAST',
  WEST: 'WEST',
});

/** @returns {string[]} */
export function allDirections() {
  return Object.values(Direction);
}

/**
 * @param {string} s
 */
export function parseDirection(s) {
  const k = String(s).trim().toUpperCase();
  if (k in Direction) return /** @type {import('./Direction.js').DirectionValue} */ (Direction[k]);
  return null;
}

/** @typedef {typeof Direction[keyof typeof Direction]} DirectionValue */
