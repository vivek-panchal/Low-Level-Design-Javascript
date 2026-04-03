import { User } from './User.js';

/** Registers and looks up users (interview `UserManager`). */
export class UserManager {
  constructor() {
    /** @type {Map<string, User>} */
    this._byId = new Map();
    /** @type {Map<string, User>} normalized name -> user */
    this._byNameKey = new Map();
  }

  /** @param {User} user */
  addUser(user) {
    if (this._byId.has(user.id)) return false;
    this._byId.set(user.id, user);
    return true;
  }

  /** @param {string} id */
  find(id) {
    return this._byId.get(id) ?? null;
  }

  /** @param {string} name */
  findByNameKey(nameKey) {
    return this._byNameKey.get(nameKey) ?? null;
  }

  /** @param {User} user */
  registerName(user) {
    const key = user.name.trim().toLowerCase();
    if (this._byNameKey.has(key)) return false;
    this._byNameKey.set(key, user);
    return true;
  }

  /** @param {string} name */
  resolveNameKey(name) {
    return name.trim().toLowerCase();
  }
}
