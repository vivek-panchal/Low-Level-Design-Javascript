import { ConnectionRequestStatus } from '../enums/ConnectionRequestStatus.js';

export class ConnectionRequest {
  constructor(id, fromUserId, toUserId) {
    this.id = id;
    this.fromUserId = fromUserId;
    this.toUserId = toUserId;
    this.status = ConnectionRequestStatus.PENDING;
  }

  accept() {
    this.status = ConnectionRequestStatus.ACCEPTED;
  }

  decline() {
    this.status = ConnectionRequestStatus.DECLINED;
  }
}
