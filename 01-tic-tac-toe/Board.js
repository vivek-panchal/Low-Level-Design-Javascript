import { Pair } from './Pair.js';

export class Board {
  constructor(size) {
    this.size = size;
    /** @type {(import('./PlayingPiece.js').PlayingPiece | null)[][]} */
    this.board = [];
    for (let i = 0; i < size; i++) {
      this.board[i] = [];
      for (let j = 0; j < size; j++) this.board[i][j] = null;
    }
  }

  addPiece(row, col, playingPiece) {
    if (row < 0 || col < 0 || row >= this.size || col >= this.size) return false;
    if (this.board[row][col] != null) return false;
    this.board[row][col] = playingPiece;
    return true;
  }

  getFreeCells() {
    const freeCells = [];
    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        if (this.board[i][j] == null) {
          freeCells.push(new Pair(i, j));
        }
      }
    }
    return freeCells;
  }

  printBoard() {
    for (let i = 0; i < this.size; i++) {
      let line = '';
      for (let j = 0; j < this.size; j++) {
        const p = this.board[i][j];
        line += (p == null ? ' ' : p.pieceType) + ' |';
      }
      console.log(line);
    }
  }

  getSize() {
    return this.size;
  }

  /**
   * Read cell piece type without exposing the raw grid (better encapsulation for game logic).
   * @returns {string | null} piece type or null if empty / out of bounds
   */
  getPieceType(row, col) {
    if (row < 0 || col < 0 || row >= this.size || col >= this.size) return null;
    const p = this.board[row][col];
    return p == null ? null : p.pieceType;
  }
}
