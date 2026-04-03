export class Transaction {
  constructor(id, type, fromAccountId, toAccountId, amount, currency, note = '') {
    this.id = id;
    this.type = type;
    this.fromAccountId = fromAccountId;
    this.toAccountId = toAccountId;
    this.amount = amount;
    this.currency = currency;
    this.note = note;
    this.timestamp = Date.now();
  }
}
