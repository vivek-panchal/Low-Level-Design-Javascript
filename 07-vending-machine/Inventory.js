import { Item } from './Item.js';

/** Product catalog + per-code stock (Map-based, like the TypeScript reference). */
export class Inventory {
  constructor() {
    /** @type {Map<string, Item>} */
    this._itemMap = new Map();
    /** @type {Map<string, number>} */
    this._stockMap = new Map();
  }

  /**
   * @param {string} code
   * @param {Item} item
   * @param {number} quantity
   */
  addItem(code, item, quantity) {
    this._itemMap.set(code, item);
    this._stockMap.set(code, quantity);
  }

  /**
   * @param {string} code
   * @param {number} extra
   */
  restock(code, extra) {
    const cur = this._stockMap.get(code) ?? 0;
    if (!this._itemMap.has(code)) throw new Error(`Unknown item code: ${code}`);
    this._stockMap.set(code, cur + extra);
  }

  /** @param {string} code */
  getItem(code) {
    return this._itemMap.get(code);
  }

  /** @param {string} code */
  isAvailable(code) {
    return (this._stockMap.get(code) ?? 0) > 0;
  }

  /** @param {string} code */
  getStock(code) {
    return this._stockMap.get(code) ?? 0;
  }

  /** @returns {IterableIterator<[string, Item]>} */
  entries() {
    return this._itemMap.entries();
  }

  /** @param {string} code */
  reduceStock(code) {
    const stock = this._stockMap.get(code);
    if (!stock || stock === 0) throw new Error('No Stock');
    this._stockMap.set(code, stock - 1);
  }
}
