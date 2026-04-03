import { OrderStatus } from '../enums/OrderStatus.js';

export class Order {
  constructor(id, lineItems) {
    this.id = id;
    /** @type {{ menuItemId: string, name: string, price: number, qty: number }[]} */
    this.lineItems = lineItems;
    this.status = OrderStatus.PENDING;
    this.total = lineItems.reduce((s, l) => s + l.price * l.qty, 0);
    this.timestamp = Date.now();
  }
}
