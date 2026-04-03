export class Notification {
  constructor(id, userId, type, content, metadata = {}) {
    this.id = id;
    this.userId = userId;
    this.type = type;
    this.content = content;
    this.metadata = metadata;
    this.read = false;
    this.createdAt = new Date();
  }
}

