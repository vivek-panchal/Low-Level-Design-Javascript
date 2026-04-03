import { createRateLimiter, Algorithm } from './RateLimiterFactory.js';

/**
 * Facade: one RateLimiter instance per registered user (by configuration).
 */
export class RateLimiterService {
  constructor() {
    /** @type {Map<string, { allowRequest: (userId: string) => boolean, destroy?: () => void }>} */
    this._limiters = new Map();
  }

  /**
   * @param {string} userId
   * @param {keyof typeof Algorithm | string} algorithm
   * @param {number} maxRequests
   * @param {number} windowSeconds
   */
  registerUser(userId, algorithm, maxRequests, windowSeconds) {
    const windowMs = windowSeconds * 1000;
    const limiter = createRateLimiter(algorithm, maxRequests, windowMs);
    this._limiters.set(userId, limiter);
  }

  /**
   * @param {string} userId
   * @returns {boolean}
   */
  allowRequest(userId) {
    const limiter = this._limiters.get(userId);
    if (!limiter) {
      throw new Error(`User not registered: ${userId}`);
    }
    return limiter.allowRequest(userId);
  }

  /** @param {string} userId */
  unregister(userId) {
    const lim = this._limiters.get(userId);
    if (lim && typeof lim.destroy === 'function') {
      lim.destroy();
    }
    this._limiters.delete(userId);
  }
}

export { Algorithm };
