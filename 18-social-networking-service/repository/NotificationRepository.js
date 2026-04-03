export class NotificationRepository {
  static #instance;

  static getInstance() {
    if (!NotificationRepository.#instance) {
      NotificationRepository.#instance = new NotificationRepository();
    }
    return NotificationRepository.#instance;
  }

  static resetInstance() {
    NotificationRepository.#instance = undefined;
  }

  constructor() {
    this.byUser = new Map();
  }

  push(notification) {
    if (!this.byUser.has(notification.userId)) this.byUser.set(notification.userId, []);
    this.byUser.get(notification.userId).push(notification);
  }

  listForUser(userId) {
    return [...(this.byUser.get(userId) || [])].sort((a, b) => b.createdAt - a.createdAt);
  }
}

