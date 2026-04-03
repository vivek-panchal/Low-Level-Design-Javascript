/**
 * Ephemeral cursor / selection (not durable). In production: Redis + TTL + WS fan-out.
 */
export class PresenceService {
  constructor({ ttlMs = 60_000 } = {}) {
    this.ttlMs = ttlMs;
    /** @type {Map<string, Map<string, { anchor: number, head: number, updatedAt: number }>>} */
    this.byDoc = new Map();
  }

  updateCursor(documentId, userId, anchor, head) {
    const now = Date.now();
    let m = this.byDoc.get(documentId);
    if (!m) {
      m = new Map();
      this.byDoc.set(documentId, m);
    }
    m.set(userId, { anchor, head, updatedAt: now });
    this.#prune(documentId, now);
    return this.getPresence(documentId);
  }

  #prune(documentId, now) {
    const m = this.byDoc.get(documentId);
    if (!m) return;
    for (const [uid, v] of m) {
      if (now - v.updatedAt > this.ttlMs) m.delete(uid);
    }
  }

  getPresence(documentId) {
    const m = this.byDoc.get(documentId);
    if (!m) return [];
    const now = Date.now();
    const out = [];
    for (const [userId, v] of m) {
      if (now - v.updatedAt > this.ttlMs) continue;
      out.push({ userId, anchor: v.anchor, head: v.head });
    }
    return out;
  }

  clearDocument(documentId) {
    this.byDoc.delete(documentId);
  }
}
