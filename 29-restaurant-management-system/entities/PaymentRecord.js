import { PaymentStatus } from '../enums/PaymentStatus.js';

export class PaymentRecord {
  constructor(id, orderId, amount, method) {
    this.id = id;
    this.orderId = orderId;
    this.amount = amount;
    this.method = method;
    this.status = PaymentStatus.PENDING;
  }
}
