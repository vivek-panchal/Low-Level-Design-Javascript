/**
 * Composite: run multiple channel strategies for one severity bucket.
 */
export class DeliveryStrategy {
  /**
   * @param {{ send(subscriber: import('./entities/Subscriber.js').Subscriber, notification: import('./entities/Notification.js').Notification): void }[]} channels
   */
  constructor(channels) {
    this.channels = channels;
  }

  /**
   * @param {import('./entities/Subscriber.js').Subscriber} subscriber
   * @param {import('./entities/Notification.js').Notification} notification
   */
  execute(subscriber, notification) {
    for (const channel of this.channels) {
      channel.send(subscriber, notification);
    }
  }
}
