/**
 * In-process pub/sub stand-in for WebSocket gateway + message broker fan-out.
 */
export class CollaborationBroadcaster {
  constructor() {
    /** @type {Map<string, Set<(e: object) => void>>} */
    this.subs = new Map();
  }

  subscribe(documentId, listener) {
    let set = this.subs.get(documentId);
    if (!set) {
      set = new Set();
      this.subs.set(documentId, set);
    }
    set.add(listener);
    return () => {
      set.delete(listener);
      if (set.size === 0) this.subs.delete(documentId);
    };
  }

  publish(documentId, event) {
    const set = this.subs.get(documentId);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(event);
      } catch {
        /* subscriber fault isolation */
      }
    }
  }

  clearDocument(documentId) {
    this.subs.delete(documentId);
  }
}
