import { PieceType } from './PieceType.js';

export class PlayingPiece {
  constructor(pieceType) {
    this.pieceType = pieceType;
  }
}

export class PlayingPieceX extends PlayingPiece {
  constructor() {
    super(PieceType.X);
  }
}

export class PlayingPieceO extends PlayingPiece {
  constructor() {
    super(PieceType.O);
  }
}
