/**
 * Sliding window: keep timestamps of accepted requests; drop those outside the window.
 */
export class SlidingWindowRateLimiter {
  /**
   * @param {number} maxRequests
   * @param {number} windowMs
   */
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    /** @type {Map<string, number[]>} */
    this._logs = new Map();
  }

  /**
   * @param {string} userId
   * @returns {boolean}
   */
  allowRequest(userId) {
    const now = Date.now();
    if (!this._logs.has(userId)) {
      this._logs.set(userId, []);
    }
    const ts = this._logs.get(userId);
    while (ts.length > 0 && ts[0] < now - this.windowMs) {
      ts.shift();
    }
    if (ts.length < this.maxRequests) {
      ts.push(now);
      return true;
    }
    return false;
  }
}
