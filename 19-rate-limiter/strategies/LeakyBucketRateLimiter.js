/**
 * Leaky bucket: FIFO queue per user; at most `capacity` waiting;
 * a timer periodically removes one entry (leak) from each non-empty queue.
 */
export class LeakyBucketRateLimiter {
  /**
   * @param {number} capacity - max queued requests (bucket size)
   * @param {number} leakIntervalMs - time between leak ticks for this bucket
   */
  constructor(capacity, leakIntervalMs) {
    this.capacity = capacity;
    this.leakIntervalMs = leakIntervalMs;
    /** @type {Map<string, number[]>} */
    this._queues = new Map();
    this._timer = setInterval(() => this._leakAll(), this.leakIntervalMs);
    if (typeof this._timer.unref === 'function') {
      this._timer.unref();
    }
  }

  _leakAll() {
    for (const q of this._queues.values()) {
      if (q.length > 0) q.shift();
    }
  }

  /**
   * @param {string} userId
   * @returns {boolean}
   */
  allowRequest(userId) {
    if (!this._queues.has(userId)) {
      this._queues.set(userId, []);
    }
    const q = this._queues.get(userId);
    if (q.length < this.capacity) {
      q.push(Date.now());
      return true;
    }
    return false;
  }

  /** Stop background leaking (e.g. tests / clean shutdown) */
  destroy() {
    clearInterval(this._timer);
  }
}
