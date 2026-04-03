import { newId } from './id.js';

export class Tag {
  /**
   * @param {string} name
   */
  constructor(name) {
    this._id = newId();
    this._name = name;
  }

  getId() {
    return this._id;
  }

  getName() {
    return this._name;
  }
}
