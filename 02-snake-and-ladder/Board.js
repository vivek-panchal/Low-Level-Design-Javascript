/**
 * 100 cells (1..size). Snakes/ladders stored as start -> end for O(1) lookup.
 * Chains jumps until stable (ladder onto snake, etc.), with cycle guard.
 */
export class Board {
  constructor(size, entities) {
    this._size = size;
    /** @type {Map<number, number>} */
    this._jump = new Map();
    for (const e of entities) {
      if (this._jump.has(e.start)) {
        throw new Error(`Duplicate snake/ladder start at cell ${e.start}`);
      }
      this._jump.set(e.start, e.end);
    }
  }

  getSize() {
    return this._size;
  }

  /**
   * Apply snake/ladder chain starting at `position` (already on board).
   * @returns {number} final cell after all jumps
   */
  getFinalPosition(position) {
    let p = position;
    const seen = new Set();
    while (this._jump.has(p)) {
      if (seen.has(p)) break;
      seen.add(p);
      p = this._jump.get(p);
    }
    return p;
  }
}
