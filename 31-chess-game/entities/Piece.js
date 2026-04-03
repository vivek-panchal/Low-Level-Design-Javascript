export class Piece {
  /**
   * @param {import('../enums/PieceType.js').PieceType[keyof typeof PieceType]} type
   * @param {import('../enums/PieceColor.js').PieceColor[keyof typeof PieceColor]} color
   */
  constructor(type, color) {
    this.type = type;
    this.color = color;
    /** @type {boolean} */
    this.hasMoved = false;
  }

  clone() {
    const p = new Piece(this.type, this.color);
    p.hasMoved = this.hasMoved;
    return p;
  }
}
