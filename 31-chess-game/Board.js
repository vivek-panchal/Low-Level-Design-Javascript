import { Piece } from './entities/Piece.js';
import { PieceType } from './enums/PieceType.js';
import { PieceColor } from './enums/PieceColor.js';

export class Board {
  constructor() {
    /** @type {(Piece | null)[][]} */
    this.grid = Array.from({ length: 8 }, () => Array(8).fill(null));
  }

  static startingPosition() {
    const b = new Board();
    const back = [PieceType.ROOK, PieceType.KNIGHT, PieceType.BISHOP, PieceType.QUEEN, PieceType.KING, PieceType.BISHOP, PieceType.KNIGHT, PieceType.ROOK];
    for (let c = 0; c < 8; c++) {
      b.grid[0][c] = new Piece(back[c], PieceColor.BLACK);
      b.grid[7][c] = new Piece(back[c], PieceColor.WHITE);
      b.grid[1][c] = new Piece(PieceType.PAWN, PieceColor.BLACK);
      b.grid[6][c] = new Piece(PieceType.PAWN, PieceColor.WHITE);
    }
    return b;
  }

  clone() {
    const b = new Board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        b.grid[r][c] = this.grid[r][c] ? this.grid[r][c].clone() : null;
      }
    }
    return b;
  }

  get(r, c) {
    if (r < 0 || r > 7 || c < 0 || c > 7) return undefined;
    return this.grid[r][c];
  }

  set(r, c, piece) {
    if (r < 0 || r > 7 || c < 0 || c > 7) return;
    this.grid[r][c] = piece;
  }

  findKing(color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.grid[r][c];
        if (p && p.type === PieceType.KING && p.color === color) return { r, c };
      }
    }
    return null;
  }
}
