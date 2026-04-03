import { CacheNode } from './CacheNode.js';

/**
 * Maintains LRU order: front = most recently used, back = least recently used.
 * Mirrors the operations in `DoublyLinkedList.hpp` from the C++ reference.
 */
export class DoublyLinkedList {
  constructor() {
    /** @type {CacheNode | null} */
    this.head = null;
    /** @type {CacheNode | null} */
    this.tail = null;
    this.size = 0;
  }

  /**
   * @param {number} key
   * @param {unknown} value
   * @returns {CacheNode}
   */
  addToFront(key, value) {
    const node = new CacheNode(key, value);
    if (!this.head) {
      this.head = this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.size += 1;
    return node;
  }

  /**
   * @param {CacheNode} node
   */
  moveToFront(node) {
    if (node === this.head) return;
    if (node === this.tail) {
      this.tail = node.prev;
      if (this.tail) this.tail.next = null;
    } else {
      if (node.prev) node.prev.next = node.next;
      if (node.next) node.next.prev = node.prev;
    }
    node.prev = null;
    node.next = this.head;
    if (this.head) this.head.prev = node;
    this.head = node;
  }

  /**
   * Remove LRU (tail). Caller owns eviction from the external map.
   * @returns {CacheNode | null}
   */
  removeLast() {
    if (!this.tail) return null;
    const node = this.tail;
    this.tail = node.prev;
    if (this.tail) {
      this.tail.next = null;
    } else {
      this.head = null;
    }
    this.size -= 1;
    return node;
  }

  isEmpty() {
    return this.size === 0;
  }
}
