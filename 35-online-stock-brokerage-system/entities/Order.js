import { OrderStatus } from '../enums/OrderStatus.js';

export class Order {
  constructor(id, accountId, symbol, qty, limitPrice, side) {
    this.id = id;
    this.accountId = accountId;
    this.symbol = symbol;
    this.qty = qty;
    this.limitPrice = limitPrice;
    this.side = side;
    this.status = OrderStatus.PENDING;
    this.executedPrice = null;
  }
}
