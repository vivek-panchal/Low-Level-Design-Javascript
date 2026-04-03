export class Cell {
  constructor() {
    this.isMine = false;
    this.isRevealed = false;
    this.isFlagged = false;
    /** Set after mines are placed. */
    this.adjacentMines = 0;
  }
}
