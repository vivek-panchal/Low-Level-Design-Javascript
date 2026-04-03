export class Player {
  constructor(name) {
    this._name = name;
    /** 0 = off the board (before cell 1); win at `boardSize`. */
    this._position = 0;
  }

  getName() {
    return this._name;
  }

  getPosition() {
    return this._position;
  }

  setPosition(position) {
    this._position = position;
  }
}
