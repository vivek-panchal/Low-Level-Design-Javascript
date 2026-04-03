import { DispenseChain } from '../dispenser/DispenseChain.js';

export class CashDispenser {
  /**
   * @param {DispenseChain} chain
   */
  constructor(chain) {
    this.chain = chain;
  }

  canDispenseCash(amount) {
    if (amount <= 0 || !Number.isInteger(amount)) return false;
    return this.chain.canDispense(amount);
  }

  /**
   * @returns {Record<number, number>}
   */
  dispenseCash(amount) {
    return this.chain.dispense(amount);
  }
}
