import { Board } from './Board.js';
import { GameStatus } from './GameStatus.js';

/**
 * Orchestrates board + win/loss + optional stats callbacks.
 */
export class MinesweeperGame {
  /**
   * @param {import('./Difficulty.js').Difficulty} difficulty
   * @param {import('./GameStats.js').GameStats} [stats]
   */
  constructor(difficulty, stats) {
    this._diff = difficulty;
    this._stats = stats ?? null;
    this._board = new Board(difficulty.rows, difficulty.cols, difficulty.mines);
    this._status = GameStatus.PLAYING;
  }

  getStatus() {
    return this._status;
  }

  getBoard() {
    return this._board;
  }

  getDifficulty() {
    return this._diff;
  }

  /** Reveal; updates status on mine / win. */
  reveal(r, c) {
    if (this._status !== GameStatus.PLAYING) return { result: 'ended' };

    const out = this._board.reveal(r, c);
    if (out === 'oob') return { result: 'oob' };
    if (out === 'flagged') return { result: 'flagged' };
    if (out === 'revealed') return { result: 'revealed' };
    if (out === 'mine') {
      this._status = GameStatus.LOST;
      this._stats?.recordLoss();
      return { result: 'mine' };
    }
    if (this._board.isWinningState()) {
      this._status = GameStatus.WON;
      this._stats?.recordWin();
      return { result: 'win' };
    }
    return { result: 'ok' };
  }

  toggleFlag(r, c) {
    if (this._status !== GameStatus.PLAYING) return { result: 'ended' };
    const out = this._board.toggleFlag(r, c);
    if (out === 'oob') return { result: 'oob' };
    if (out === 'revealed') return { result: 'revealed' };
    return { result: 'ok' };
  }
}
