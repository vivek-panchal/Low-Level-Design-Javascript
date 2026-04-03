import { Cell } from './Cell.js';

export class Board {
  /**
   * @param {number} rows
   * @param {number} cols
   * @param {number} mineCount
   */
  constructor(rows, cols, mineCount) {
    if (rows < 1 || cols < 1) {
      throw new Error('Board dimensions must be positive');
    }
    if (mineCount < 0 || mineCount > rows * cols) {
      throw new Error('mineCount must be between 0 and rows×cols inclusive');
    }
    this._rows = rows;
    this._cols = cols;
    this._mineCount = mineCount;
    /** @type {Cell[][]} */
    this._grid = [];
    for (let r = 0; r < rows; r++) {
      this._grid[r] = [];
      for (let c = 0; c < cols; c++) this._grid[r][c] = new Cell();
    }
    /** Mines placed after first safe reveal. */
    this._minesPlaced = false;
  }

  get rows() {
    return this._rows;
  }
  get cols() {
    return this._cols;
  }
  get mineCount() {
    return this._mineCount;
  }

  minesPlaced() {
    return this._minesPlaced;
  }

  inBounds(r, c) {
    return r >= 0 && r < this._rows && c >= 0 && c < this._cols;
  }

  /** @param {number} r
   * @param {number} c */
  cellAt(r, c) {
    return this._grid[r][c];
  }

  /**
   * First reveal: place mines avoiding `safeR,safeC` and all 8 neighbors.
   * @param {number} safeR
   * @param {number} safeC
   */
  _placeMines(safeR, safeC) {
    const forbidden = new Set();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = safeR + dr;
        const c = safeC + dc;
        if (this.inBounds(r, c)) forbidden.add(`${r},${c}`);
      }
    }

    const candidates = [];
    for (let r = 0; r < this._rows; r++) {
      for (let c = 0; c < this._cols; c++) {
        if (!forbidden.has(`${r},${c}`)) candidates.push([r, c]);
      }
    }

    if (candidates.length < this._mineCount) {
      throw new Error('Not enough cells to place mines after first-click safe zone');
    }

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (let k = 0; k < this._mineCount; k++) {
      const [r, c] = candidates[k];
      this._grid[r][c].isMine = true;
    }

    for (let r = 0; r < this._rows; r++) {
      for (let c = 0; c < this._cols; c++) {
        if (this._grid[r][c].isMine) continue;
        let n = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (this.inBounds(nr, nc) && this._grid[nr][nc].isMine) n++;
          }
        }
        this._grid[r][c].adjacentMines = n;
      }
    }

    this._minesPlaced = true;
  }

  /** @returns {number} */
  countFlags() {
    let n = 0;
    for (let r = 0; r < this._rows; r++) {
      for (let c = 0; c < this._cols; c++) {
        if (this._grid[r][c].isFlagged) n++;
      }
    }
    return n;
  }

  /** @returns {number} */
  countRevealedSafe() {
    let n = 0;
    for (let r = 0; r < this._rows; r++) {
      for (let c = 0; c < this._cols; c++) {
        const cell = this._grid[r][c];
        if (cell.isRevealed && !cell.isMine) n++;
      }
    }
    return n;
  }

  /** Safe cells left to reveal = total non-mines - revealed safe */
  safeCellsToReveal() {
    return this._rows * this._cols - this._mineCount;
  }

  isWinningState() {
    return this.countRevealedSafe() >= this.safeCellsToReveal();
  }

  /**
   * Reveal cell. On first call, places mines (first click always safe).
   * @returns {'mine' | 'ok' | 'flagged' | 'revealed'}
   */
  reveal(r, c) {
    if (!this.inBounds(r, c)) return 'oob';
    if (!this._minesPlaced) this._placeMines(r, c);

    const cell = this._grid[r][c];
    if (cell.isFlagged) return 'flagged';
    if (cell.isRevealed) return 'revealed';
    if (cell.isMine) {
      cell.isRevealed = true;
      return 'mine';
    }

    this._floodReveal(r, c);
    return 'ok';
  }

  _floodReveal(startR, startC) {
    const stack = [[startR, startC]];
    while (stack.length) {
      const [r, c] = stack.pop();
      const cell = this._grid[r][c];
      if (cell.isRevealed || cell.isFlagged || cell.isMine) continue;
      cell.isRevealed = true;
      if (cell.adjacentMines !== 0) continue;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (!this.inBounds(nr, nc)) continue;
          const n = this._grid[nr][nc];
          if (!n.isRevealed && !n.isFlagged && !n.isMine) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }

  /**
   * Flag / unflag only (mines are placed on first *reveal*, not on first flag).
   * @returns {'ok' | 'revealed' | 'oob'}
   */
  toggleFlag(r, c) {
    if (!this.inBounds(r, c)) return 'oob';
    const cell = this._grid[r][c];
    if (cell.isRevealed) return 'revealed';
    cell.isFlagged = !cell.isFlagged;
    return 'ok';
  }
}
