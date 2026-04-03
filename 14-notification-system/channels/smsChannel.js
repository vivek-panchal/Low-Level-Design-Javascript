export const smsChannel = {
  /**
   * @param {import('../entities/Subscriber.js').Subscriber} subscriber
   * @param {import('../entities/Notification.js').Notification} notification
   */
  send(subscriber, notification) {
    console.log(
      `[SMS] to ${subscriber.phone} (${subscriber.name}): [${notification.severity}] ${notification.message}`
    );
  },
};
