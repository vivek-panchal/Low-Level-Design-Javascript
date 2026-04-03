/** Presets from common Minesweeper / interview specs (AlgoMaster-style). */
export const Difficulty = Object.freeze({
  EASY: { id: 'easy', label: 'Easy (9×9, 10 mines)', rows: 9, cols: 9, mines: 10 },
  MEDIUM: {
    id: 'medium',
    label: 'Medium (16×16, 40 mines)',
    rows: 16,
    cols: 16,
    mines: 40,
  },
  HARD: {
    id: 'hard',
    label: 'Hard (16×30, 99 mines)',
    rows: 16,
    cols: 30,
    mines: 99,
  },
});

/** @param {string} id */
export function getDifficulty(id) {
  const k = String(id).toLowerCase();
  if (k === 'easy' || k === 'e') return Difficulty.EASY;
  if (k === 'medium' || k === 'm') return Difficulty.MEDIUM;
  if (k === 'hard' || k === 'h') return Difficulty.HARD;
  return null;
}

export function listDifficulties() {
  return [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD];
}
