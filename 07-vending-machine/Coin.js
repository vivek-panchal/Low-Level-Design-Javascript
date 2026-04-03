/** US coin values in cents — matches awesome-low-level-design TypeScript `Coin` enum. */
export const Coin = Object.freeze({
  PENNY: 1,
  NICKEL: 5,
  DIME: 10,
  QUARTER: 25,
});

/** @param {string} key */
export function parseCoin(key) {
  const k = String(key).toUpperCase();
  if (k in Coin) return /** @type {number} */ (Coin[/** @type {keyof typeof Coin} */ (k)]);
  return null;
}
