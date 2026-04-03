export class Dice {
  constructor(minValue = 1, maxValue = 6) {
    this._min = minValue;
    this._max = maxValue;
  }

  /** Inclusive random integer in [min, max]. */
  roll() {
    return Math.floor(Math.random() * (this._max - this._min + 1)) + this._min;
  }
}
