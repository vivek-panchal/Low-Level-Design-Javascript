export class FriendRequestRepository {
  static #instance;

  static getInstance() {
    if (!FriendRequestRepository.#instance) {
      FriendRequestRepository.#instance = new FriendRequestRepository();
    }
    return FriendRequestRepository.#instance;
  }

  static resetInstance() {
    FriendRequestRepository.#instance = undefined;
  }

  constructor() {
    this.byId = new Map();
  }

  save(request) {
    this.byId.set(request.id, request);
  }

  getById(id) {
    return this.byId.get(id) || null;
  }

  findPendingBetween(fromUserId, toUserId) {
    for (const req of this.byId.values()) {
      if (
        req.fromUserId === fromUserId &&
        req.toUserId === toUserId &&
        req.status === 'PENDING'
      ) {
        return req;
      }
    }
    return null;
  }

  listByReceiver(userId) {
    return [...this.byId.values()].filter((r) => r.toUserId === userId);
  }
}

