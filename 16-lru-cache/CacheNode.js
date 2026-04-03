/**
 * Node in the doubly linked list (key ↔ value, for map lookup eviction).
 */
export class CacheNode {
  /**
   * @param {number} key
   * @param {unknown} value
   */
  constructor(key, value) {
    this.key = key;
    this.value = value;
    /** @type {CacheNode | null} */
    this.prev = null;
    /** @type {CacheNode | null} */
    this.next = null;
  }
}
