/**
 * Fixed window: per-user counter resets when the window slides forward.
 * State: userId -> { count, windowStartMs }
 */
export class FixedWindowRateLimiter {
  /**
   * @param {number} maxRequests
   * @param {number} windowMs
   */
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    /** @type {Map<string, { count: number, windowStartMs: number }>} */
    this._users = new Map();
  }

  /**
   * @param {string} userId
   * @returns {boolean}
   */
  allowRequest(userId) {
    const now = Date.now();
    let s = this._users.get(userId);
    if (!s) {
      this._users.set(userId, { count: 1, windowStartMs: now });
      return true;
    }
    if (now - s.windowStartMs >= this.windowMs) {
      s.count = 1;
      s.windowStartMs = now;
      return true;
    }
    s.count += 1;
    return s.count <= this.maxRequests;
  }
}
