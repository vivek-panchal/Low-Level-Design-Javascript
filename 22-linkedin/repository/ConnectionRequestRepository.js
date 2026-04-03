import { ConnectionRequestStatus } from '../enums/ConnectionRequestStatus.js';

export class ConnectionRequestRepository {
  static #instance;

  static getInstance() {
    if (!ConnectionRequestRepository.#instance) ConnectionRequestRepository.#instance = new ConnectionRequestRepository();
    return ConnectionRequestRepository.#instance;
  }

  static resetInstance() {
    ConnectionRequestRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/ConnectionRequest.js').ConnectionRequest>} */
    this.byId = new Map();
  }

  save(r) {
    this.byId.set(r.id, r);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  findPendingBetween(a, b) {
    for (const r of this.byId.values()) {
      if (r.status !== ConnectionRequestStatus.PENDING) continue;
      if ((r.fromUserId === a && r.toUserId === b) || (r.fromUserId === b && r.toUserId === a)) return r;
    }
    return null;
  }
}
