import { randomUUID } from 'crypto';

export class User {
  /**
   * @param {string} name
   * @param {import('../Location.js').Location} location
   */
  constructor(name, location) {
    this.id = randomUUID();
    this.name = name;
    this.location = location;
  }
}
