import { Notification } from './entities/Notification.js';
import { NotificationRepository } from './repository/NotificationRepository.js';

export class NotificationService {
  constructor({ idGenerator }) {
    this.repo = NotificationRepository.getInstance();
    this.idGenerator = idGenerator;
  }

  send(userId, type, content, metadata = {}) {
    const notification = new Notification(this.idGenerator('n'), userId, type, content, metadata);
    this.repo.push(notification);
    return notification;
  }

  listForUser(userId) {
    return this.repo.listForUser(userId);
  }
}

