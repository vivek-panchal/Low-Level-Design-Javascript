import { encodeBase62 } from './Base62.js';

/**
 * Monotonic counter → Base62 short codes (counter service pattern from HLD discussions).
 * Collisions avoided by uniqueness of counter; DB check would be needed if hashing random inputs.
 */
export class ShortCodeGenerator {
  constructor() {
    this._counter = 0;
  }

  /**
   * @param {number} [minLength] pad with leading zeros via alphabet[0] — optional; keep variable length for demo
   */
  nextCode() {
    this._counter += 1;
    return encodeBase62(this._counter);
  }
}
