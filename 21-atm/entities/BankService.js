import { Account } from './Account.js';
import { Card } from './Card.js';

/**
 * In-memory bank + card registry (stand-in for core banking APIs).
 */
export class BankService {
  constructor() {
    /** @type {Map<string, Account>} */
    this.accounts = new Map();
    /** @type {Map<string, Card>} */
    this.cards = new Map();
    /** @type {Map<string, string>} cardNumber -> accountNumber */
    this.cardToAccount = new Map();
  }

  createAccount(accountNumber, initialBalance) {
    if (this.accounts.has(accountNumber)) throw new Error('Account already exists');
    const acc = new Account(accountNumber, initialBalance);
    this.accounts.set(accountNumber, acc);
    return acc;
  }

  createCard(cardNumber, pin) {
    if (this.cards.has(cardNumber)) throw new Error('Card already exists');
    const card = new Card(cardNumber, pin);
    this.cards.set(cardNumber, card);
    return card;
  }

  linkCardToAccount(card, account) {
    this.cardToAccount.set(card.cardNumber, account.accountNumber);
  }

  getCard(cardNumber) {
    return this.cards.get(cardNumber) ?? null;
  }

  getAccountForCard(card) {
    const accNum = this.cardToAccount.get(card.cardNumber);
    return accNum ? this.accounts.get(accNum) ?? null : null;
  }

  authenticate(card, pin) {
    return card.pin === pin;
  }

  getBalance(card) {
    const acc = this.getAccountForCard(card);
    if (!acc) throw new Error('Card not linked to account');
    return acc.getBalance();
  }

  withdrawMoney(card, amount) {
    const acc = this.getAccountForCard(card);
    if (!acc) throw new Error('Card not linked to account');
    acc.withdraw(amount);
  }

  depositMoney(card, amount) {
    const acc = this.getAccountForCard(card);
    if (!acc) throw new Error('Card not linked to account');
    acc.deposit(amount);
  }
}
