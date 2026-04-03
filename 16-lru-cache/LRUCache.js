import { DoublyLinkedList } from './DoublyLinkedList.js';

const NOT_FOUND = -1;

/**
 * Hash map + doubly linked list: O(1) average get / put.
 * @see https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/lru-cache.md
 */
export class LRUCache {
  /**
   * @param {number} capacity
   */
  constructor(capacity) {
    if (capacity < 1) throw new Error('capacity must be >= 1');
    this.capacity = capacity;
    /** @type {Map<number, import('./CacheNode.js').CacheNode>} */
    this.cache = new Map();
    this.list = new DoublyLinkedList();
  }

  /**
   * @param {number} key
   * @returns {number} value, or -1 if missing (LeetCode / problem statement convention)
   */
  get(key) {
    const node = this.cache.get(key);
    if (!node) return NOT_FOUND;
    this.list.moveToFront(node);
    return /** @type {number} */ (node.value);
  }

  /**
   * @param {number} key
   * @param {number} value
   */
  put(key, value) {
    if (this.cache.has(key)) {
      const node = this.cache.get(key);
      node.value = value;
      this.list.moveToFront(node);
      return;
    }
    if (this.cache.size >= this.capacity) {
      const lru = this.list.removeLast();
      if (lru) {
        this.cache.delete(lru.key);
      }
    }
    const node = this.list.addToFront(key, value);
    this.cache.set(key, node);
  }

  clear() {
    this.cache.clear();
    this.list = new DoublyLinkedList();
  }

  /** MRU → LRU for debugging / demo */
  display() {
    const out = [];
    let n = this.list.head;
    while (n) {
      out.push(`${n.key}=${n.value}`);
      n = n.next;
    }
    console.log(out.length ? out.join(' -> ') : '(empty)');
  }

  get size() {
    return this.cache.size;
  }
}

export { NOT_FOUND };
