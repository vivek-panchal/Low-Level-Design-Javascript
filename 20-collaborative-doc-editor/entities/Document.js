import { PermissionRole } from '../enums/PermissionRole.js';

export class Document {
  constructor(id, title, ownerId, content = '') {
    this.id = id;
    this.title = title;
    this.ownerId = ownerId;
    this.content = content;
    /** @type {number} Monotonic server sequence of last applied operation */
    this.headSeq = 0;
    /** @type {Map<string, string>} userId -> PermissionRole */
    this.collaborators = new Map();
    this.collaborators.set(ownerId, PermissionRole.OWNER);
  }

  setTitle(title) {
    if (title != null && title !== '') this.title = title;
  }

  getRole(userId) {
    return this.collaborators.get(userId) ?? null;
  }

  grant(userId, role) {
    this.collaborators.set(userId, role);
  }

  revoke(userId) {
    if (userId === this.ownerId) throw new Error('Cannot revoke owner');
    this.collaborators.delete(userId);
  }
}
