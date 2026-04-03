import { randomUUID } from 'crypto';

export class Payment {
  constructor(amount, status, transactionId) {
    this.id = randomUUID();
    this.amount = amount;
    this.status = status;
    this.transactionId = transactionId;
  }
}
