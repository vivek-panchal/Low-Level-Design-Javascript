import { newId } from './id.js';

export class User {
  /**
   * @param {string} name
   * @param {string} email
   */
  constructor(name, email) {
    this._userId = newId();
    this._name = name;
    this._email = email;
    this._reputation = 0;
  }

  /** @param {number} value */
  updateReputation(value) {
    this._reputation += value;
    if (this._reputation < 0) this._reputation = 0;
  }

  getUserId() {
    return this._userId;
  }

  getName() {
    return this._name;
  }

  getReputation() {
    return this._reputation;
  }

  getEmail() {
    return this._email;
  }
}
