export class NotificationRepository {
  static #instance;

  static getInstance() {
    if (!NotificationRepository.#instance) NotificationRepository.#instance = new NotificationRepository();
    return NotificationRepository.#instance;
  }

  static resetInstance() {
    NotificationRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/Notification.js').Notification[]>} */
    this.byUser = new Map();
  }

  add(notification) {
    const list = this.byUser.get(notification.userId) ?? [];
    list.push(notification);
    this.byUser.set(notification.userId, list);
  }

  listForUser(userId) {
    const list = this.byUser.get(userId) ?? [];
    return [...list].sort((a, b) => b.timestamp - a.timestamp);
  }
}
