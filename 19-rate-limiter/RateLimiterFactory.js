import { FixedWindowRateLimiter } from './strategies/FixedWindowRateLimiter.js';
import { SlidingWindowRateLimiter } from './strategies/SlidingWindowRateLimiter.js';
import { TokenBucketRateLimiter } from './strategies/TokenBucketRateLimiter.js';
import { LeakyBucketRateLimiter } from './strategies/LeakyBucketRateLimiter.js';

/** @typedef {'fixed'|'sliding'|'token-bucket'|'leaky-bucket'} AlgorithmKind */

export const Algorithm = Object.freeze({
  FIXED: 'fixed',
  SLIDING: 'sliding',
  TOKEN_BUCKET: 'token-bucket',
  LEAKY_BUCKET: 'leaky-bucket'
});

/**
 * @param {AlgorithmKind} type
 * @param {number} maxRequests - max requests per window (or bucket capacity for token/leaky)
 * @param {number} windowMs - window length in ms (also used to derive refill/leak intervals)
 */
export function createRateLimiter(type, maxRequests, windowMs) {
  if (maxRequests < 1) throw new Error('maxRequests must be >= 1');
  if (windowMs < 1) throw new Error('windowMs must be >= 1');

  switch (type) {
    case Algorithm.FIXED:
      return new FixedWindowRateLimiter(maxRequests, windowMs);
    case Algorithm.SLIDING:
      return new SlidingWindowRateLimiter(maxRequests, windowMs);
    case Algorithm.TOKEN_BUCKET: {
      const windowSec = windowMs / 1000;
      const refillPerSecond = maxRequests / windowSec;
      return new TokenBucketRateLimiter(maxRequests, refillPerSecond);
    }
    case Algorithm.LEAKY_BUCKET: {
      const leakIntervalMs = Math.max(1, Math.floor(windowMs / maxRequests));
      return new LeakyBucketRateLimiter(maxRequests, leakIntervalMs);
    }
    default:
      throw new Error(`Unsupported algorithm: ${type}`);
  }
}
