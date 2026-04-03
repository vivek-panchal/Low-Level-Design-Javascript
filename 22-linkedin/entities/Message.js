export class Message {
  constructor(id, fromUserId, toUserId, content) {
    this.id = id;
    this.fromUserId = fromUserId;
    this.toUserId = toUserId;
    this.content = content;
    this.timestamp = Date.now();
  }
}
