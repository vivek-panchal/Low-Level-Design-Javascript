/** Standard Base62 alphabet: 0-9, a-z, A-Z (62^7 ≈ 3.5T space for 7-char codes). @see GeeksforGeeks URL shortening article */

const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * @param {number} n non-negative integer
 * @returns {string}
 */
export function encodeBase62(n) {
  if (n < 0) throw new RangeError('encodeBase62 expects n >= 0');
  if (n === 0) return ALPHABET[0];
  let s = '';
  let x = n;
  while (x > 0) {
    s = ALPHABET[x % 62] + s;
    x = Math.floor(x / 62);
  }
  return s;
}

/**
 * @param {string} s
 */
export function decodeBase62(s) {
  let n = 0;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    const idx = ALPHABET.indexOf(c);
    if (idx < 0) throw new Error(`Invalid base62 char: ${c}`);
    n = n * 62 + idx;
  }
  return n;
}
