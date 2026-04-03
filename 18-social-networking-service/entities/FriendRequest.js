import { FriendRequestStatus } from '../enums/FriendRequestStatus.js';

export class FriendRequest {
  constructor(id, fromUserId, toUserId) {
    this.id = id;
    this.fromUserId = fromUserId;
    this.toUserId = toUserId;
    this.status = FriendRequestStatus.PENDING;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  updateStatus(status) {
    this.status = status;
    this.updatedAt = new Date();
  }
}

