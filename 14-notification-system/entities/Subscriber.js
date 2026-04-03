export class Subscriber {
  /**
   * @param {string} subscriberId
   * @param {string} name
   * @param {{ email?: string, phone?: string }} [contact] — used by channel strategies for demo output
   */
  constructor(subscriberId, name, contact = {}) {
    this.subscriberId = subscriberId;
    this.name = name;
    this.email = contact.email ?? `${subscriberId}@example.com`;
    this.phone = contact.phone ?? '+1-555-0000';
  }

  toString() {
    return this.name;
  }
}
