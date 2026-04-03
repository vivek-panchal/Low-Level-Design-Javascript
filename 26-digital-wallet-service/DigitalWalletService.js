import { Currency } from './enums/Currency.js';
import { CurrencyConverter } from './CurrencyConverter.js';
import { WalletUser } from './entities/WalletUser.js';
import { WalletAccount } from './entities/WalletAccount.js';
import { Transaction } from './entities/Transaction.js';
import { PaymentMethodLink } from './paymentMethods.js';

export class DigitalWalletService {
  static #instance;

  static getInstance() {
    if (!DigitalWalletService.#instance) DigitalWalletService.#instance = new DigitalWalletService();
    return DigitalWalletService.#instance;
  }

  static resetInstance() {
    DigitalWalletService.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, WalletUser>} */
    this.users = new Map();
    /** @type {Map<string, WalletAccount>} */
    this.accounts = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  createUser(name, email, password) {
    if (!name || !email || !password) throw new Error('missing fields');
    const u = new WalletUser(this.id('u'), name, email, password);
    this.users.set(u.id, u);
    return u;
  }

  createAccount(userId, currency) {
    const u = this.#user(userId);
    if (!Object.values(Currency).includes(currency)) throw new Error('Bad currency');
    const acc = new WalletAccount(this.id('acc'), u.id, currency);
    u.accounts.push(acc);
    this.accounts.set(acc.id, acc);
    return acc;
  }

  addPaymentMethod(userId, kind, label, meta) {
    const u = this.#user(userId);
    const pm = new PaymentMethodLink(this.id('pm'), kind, label, meta);
    u.paymentMethods.push(pm);
    return pm;
  }

  removePaymentMethod(userId, pmId) {
    const u = this.#user(userId);
    const i = u.paymentMethods.findIndex((p) => p.id === pmId);
    if (i < 0) throw new Error('Payment method not found');
    u.paymentMethods.splice(i, 1);
  }

  deposit(userId, accountId, amount) {
    const u = this.#user(userId);
    const acc = this.#account(accountId);
    if (acc.userId !== u.id) throw new Error('Forbidden');
    acc.deposit(amount);
    const t = new Transaction(this.id('tx'), 'DEPOSIT', null, acc.id, amount, acc.currency);
    acc.transactions.push(t);
    return t;
  }

  transferBetweenUsers(fromUserId, fromAccountId, toAccountId, amount) {
    const fromAcc = this.#account(fromAccountId);
    const toAcc = this.#account(toAccountId);
    this.#user(fromUserId);
    if (fromAcc.userId !== fromUserId) throw new Error('Forbidden');
    let debit = amount;
    let credit = amount;
    let currency = fromAcc.currency;
    if (fromAcc.currency !== toAcc.currency) {
      credit = CurrencyConverter.convert(amount, fromAcc.currency, toAcc.currency);
      currency = `${fromAcc.currency}->${toAcc.currency}`;
    }
    fromAcc.withdraw(amount);
    toAcc.deposit(credit);
    const t = new Transaction(this.id('tx'), 'TRANSFER', fromAcc.id, toAcc.id, amount, currency);
    fromAcc.transactions.push(t);
    toAcc.transactions.push(
      new Transaction(this.id('tx'), 'TRANSFER_IN', fromAcc.id, toAcc.id, credit, toAcc.currency)
    );
    return t;
  }

  withdrawToExternal(userId, accountId, amount, _externalRef) {
    const acc = this.#account(accountId);
    if (acc.userId !== userId) throw new Error('Forbidden');
    acc.withdraw(amount);
    const t = new Transaction(this.id('tx'), 'WITHDRAW_EXTERNAL', acc.id, null, amount, acc.currency);
    acc.transactions.push(t);
    return t;
  }

  getStatement(userId, accountId) {
    const acc = this.#account(accountId);
    if (acc.userId !== userId) throw new Error('Forbidden');
    return [...acc.transactions].sort((a, b) => a.timestamp - b.timestamp);
  }

  getAccount(accountId) {
    return this.#account(accountId);
  }

  #user(id) {
    const u = this.users.get(id);
    if (!u) throw new Error('User not found');
    return u;
  }

  #account(id) {
    const a = this.accounts.get(id);
    if (!a) throw new Error('Account not found');
    return a;
  }
}
