export class Transaction {
  constructor(from, to, amount) {
    this.from = from;
    this.to = to;
    this.amount = amount;
  }

  toString() {
    return `${this.from.name} should pay ${this.to.name} $${this.amount.toFixed(2)}`;
  }
}
