import { OrderStatus } from '../enums/OrderStatus.js';

export class Order {
  constructor(id, userId, items, total) {
    this.id = id;
    this.userId = userId;
    /** @type {{ productId: string, name: string, unitPrice: number, qty: number }[]} */
    this.items = items;
    this.total = total;
    this.status = OrderStatus.PENDING;
    this.paymentRef = null;
  }
}
