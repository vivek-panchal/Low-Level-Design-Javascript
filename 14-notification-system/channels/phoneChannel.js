export const phoneChannel = {
  /**
   * @param {import('../entities/Subscriber.js').Subscriber} subscriber
   * @param {import('../entities/Notification.js').Notification} notification
   */
  send(subscriber, notification) {
    console.log(
      `[PHONE] call ${subscriber.phone} (${subscriber.name}): urgent [${notification.severity}] — ${notification.message}`
    );
  },
};
