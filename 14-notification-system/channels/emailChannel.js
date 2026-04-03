export const emailChannel = {
  /**
   * @param {import('../entities/Subscriber.js').Subscriber} subscriber
   * @param {import('../entities/Notification.js').Notification} notification
   */
  send(subscriber, notification) {
    console.log(
      `[EMAIL] to ${subscriber.email} (${subscriber.name}): [${notification.severity}] ${notification.message}`
    );
  },
};
