export class NotificationManager {
  constructor() {
    /** @type {Map<string, string[]>} */
    this.logsByOrder = new Map();
  }

  /**
   * @param {string} orderId
   * @param {string} message
   */
  notify(orderId, message) {
    const line = `[order ${orderId.slice(0, 8)}…] ${message}`;
    console.log(line);
    const list = this.logsByOrder.get(orderId) ?? [];
    list.push(message);
    this.logsByOrder.set(orderId, list);
  }

  /**
   * @param {string} orderId
   */
  getLog(orderId) {
    return this.logsByOrder.get(orderId) ?? [];
  }
}
