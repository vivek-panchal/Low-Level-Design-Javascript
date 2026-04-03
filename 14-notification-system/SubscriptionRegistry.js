export class SubscriptionRegistry {
  constructor() {
    /** @type {Map<string, import('./SubscriptionPreference.js').SubscriptionPreference[]>} */
    this.registry = new Map();
  }

  /**
   * @param {import('./SubscriptionPreference.js').SubscriptionPreference} preference
   */
  addSubscription(preference) {
    const list = this.registry.get(preference.clientId) ?? [];
    list.push(preference);
    this.registry.set(preference.clientId, list);
  }

  /**
   * @param {string} clientId
   */
  getSubscribers(clientId) {
    return this.registry.get(clientId) ?? [];
  }
}
