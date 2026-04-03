export class Item {
  /**
   * @param {string} code
   * @param {string} name
   * @param {number} price cents
   */
  constructor(code, name, price) {
    this._code = code;
    this._name = name;
    this._price = price;
  }

  getCode() {
    return this._code;
  }

  getName() {
    return this._name;
  }

  getPrice() {
    return this._price;
  }
}
