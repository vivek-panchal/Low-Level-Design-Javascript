import { Profile } from './Profile.js';

export class User {
  constructor(id, name, email, password) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.profile = new Profile();
    /** @type {Set<string>} connected user ids */
    this.connectionIds = new Set();
    /** @type {import('./Message.js').Message[]} */
    this.inbox = [];
    /** @type {import('./Message.js').Message[]} */
    this.sent = [];
  }
}
