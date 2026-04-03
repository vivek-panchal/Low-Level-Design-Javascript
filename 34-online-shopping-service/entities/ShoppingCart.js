/** @typedef {{ productId: string, name: string, unitPrice: number, qty: number }} CartLine */

export class ShoppingCart {
  constructor() {
    /** @type {Map<string, CartLine>} */
    this.lines = new Map();
  }

  add(productId, name, unitPrice, qty) {
    const cur = this.lines.get(productId);
    if (cur) cur.qty += qty;
    else this.lines.set(productId, { productId, name, unitPrice, qty });
  }

  remove(productId) {
    this.lines.delete(productId);
  }

  total() {
    let t = 0;
    for (const l of this.lines.values()) t += l.unitPrice * l.qty;
    return Math.round(t * 100) / 100;
  }

  clear() {
    this.lines.clear();
  }

  toOrderItems() {
    return [...this.lines.values()].map((l) => ({
      productId: l.productId,
      name: l.name,
      unitPrice: l.unitPrice,
      qty: l.qty
    }));
  }
}
