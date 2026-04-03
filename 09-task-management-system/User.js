import { newId } from './id.js';

export class User {
  /**
   * @param {string} name
   * @param {string} email
   */
  constructor(name, email) {
    this._id = newId();
    this._name = name;
    this._email = email;
  }

  getName() {
    return this._name;
  }

  getId() {
    return this._id;
  }

  getEmail() {
    return this._email;
  }
}
