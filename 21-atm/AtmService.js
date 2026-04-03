import { BankService } from './entities/BankService.js';
import { CashDispenser } from './entities/CashDispenser.js';
import { DispenseChain } from './dispenser/DispenseChain.js';
import { IdleState } from './state/atmStates.js';

export class AtmService {
  static #instance;

  static getInstance() {
    if (!AtmService.#instance) AtmService.#instance = new AtmService();
    return AtmService.#instance;
  }

  static resetInstance() {
    AtmService.#instance = undefined;
  }

  constructor() {
    this.bankService = new BankService();
    const c1 = new DispenseChain(100, 10);
    const c2 = new DispenseChain(50, 20);
    const c3 = new DispenseChain(20, 30);
    c1.setNext(c2);
    c2.setNext(c3);
    this.cashDispenser = new CashDispenser(c1);
    /** @type {import('./state/AtmState.js').AtmState} */
    this.currentState = new IdleState();
    /** @type {import('./entities/Card.js').Card | null} */
    this.currentCard = null;
  }

  /** Seed demo cards (matches awesome-LLD Java sample). */
  seedDemoData() {
    const a1 = this.bankService.createAccount('1234567890', 1000);
    const card1 = this.bankService.createCard('1234-5678-9012-3456', '1234');
    this.bankService.linkCardToAccount(card1, a1);

    const a2 = this.bankService.createAccount('9876543210', 500);
    const card2 = this.bankService.createCard('9876-5432-1098-7654', '4321');
    this.bankService.linkCardToAccount(card2, a2);
  }

  changeState(state) {
    this.currentState = state;
  }

  setCurrentCard(card) {
    this.currentCard = card;
  }

  getCurrentCard() {
    return this.currentCard;
  }

  authenticate(pin) {
    if (!this.currentCard) return false;
    return this.bankService.authenticate(this.currentCard, pin);
  }

  insertCard(cardNumber) {
    return this.currentState.insertCard(this, cardNumber);
  }

  enterPin(pin) {
    return this.currentState.enterPin(this, pin);
  }

  selectOperation(op, ...args) {
    return this.currentState.selectOperation(this, op, args);
  }

  ejectCard() {
    return this.currentState.ejectCard(this);
  }

  getCassetteSnapshot() {
    return this.cashDispenser.chain.snapshot();
  }
}
