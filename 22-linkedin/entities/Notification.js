export class Notification {
  constructor(id, userId, type, content, payload = {}) {
    this.id = id;
    this.userId = userId;
    this.type = type;
    this.content = content;
    this.payload = payload;
    this.timestamp = Date.now();
  }
}
