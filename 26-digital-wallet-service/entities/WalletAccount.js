export class WalletAccount {
  constructor(id, userId, currency) {
    this.id = id;
    this.userId = userId;
    this.currency = currency;
    this.balance = 0;
    /** @type {import('./Transaction.js').Transaction[]} */
    this.transactions = [];
  }

  deposit(amount) {
    if (amount <= 0) throw new Error('Invalid amount');
    this.balance += amount;
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error('Invalid amount');
    if (amount > this.balance) throw new Error('Insufficient balance');
    this.balance -= amount;
  }
}
