/**
 * Token bucket: burst up to capacity; tokens refill continuously at refillPerSecond.
 */
export class TokenBucketRateLimiter {
  /**
   * @param {number} capacity - max tokens (burst size)
   * @param {number} refillPerSecond - tokens added per second (steady rate)
   */
  constructor(capacity, refillPerSecond) {
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    /** @type {Map<string, { tokens: number, lastRefillMs: number }>} */
    this._state = new Map();
  }

  /**
   * @param {string} userId
   * @returns {boolean}
   */
  allowRequest(userId) {
    const now = Date.now();
    let s = this._state.get(userId);
    if (!s) {
      s = { tokens: this.capacity, lastRefillMs: now };
      this._state.set(userId, s);
    } else {
      const elapsedSec = (now - s.lastRefillMs) / 1000;
      if (elapsedSec > 0) {
        const add = elapsedSec * this.refillPerSecond;
        s.tokens = Math.min(this.capacity, s.tokens + add);
        s.lastRefillMs = now;
      }
    }
    if (s.tokens >= 1) {
      s.tokens -= 1;
      return true;
    }
    return false;
  }
}
