export class Account {
  constructor(id, userId) {
    this.id = id;
    this.userId = userId;
    this.balance = 0;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error('Invalid amount');
    this.balance += amount;
    return this.balance;
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error('Invalid amount');
    if (amount > this.balance) throw new Error('Insufficient funds');
    this.balance -= amount;
    return this.balance;
  }
}
