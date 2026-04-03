export class Account {
  constructor(accountNumber, initialBalance) {
    this.accountNumber = accountNumber;
    /** @type {number} */
    this.balance = initialBalance;
  }

  getBalance() {
    return this.balance;
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error('Withdrawal amount must be positive');
    if (amount > this.balance) throw new Error('Insufficient balance');
    this.balance -= amount;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error('Deposit amount must be positive');
    this.balance += amount;
  }
}
