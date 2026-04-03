export class NotificationService {
  /**
   * @param {import('./SubscriptionRegistry.js').SubscriptionRegistry} registry
   */
  constructor(registry) {
    this.registry = registry;
  }

  /**
   * @param {import('./entities/Notification.js').Notification} notification
   */
  publish(notification) {
    const preferences = this.registry.getSubscribers(notification.clientId);
    for (const preference of preferences) {
      const strategy = preference.getStrategy(notification.severity);
      if (strategy) {
        strategy.execute(preference.subscriber, notification);
      }
    }
  }
}
