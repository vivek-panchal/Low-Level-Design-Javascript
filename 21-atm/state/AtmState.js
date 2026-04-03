export class AtmState {
  /** @param {object} atm */
  insertCard(atm, _cardNumber) {
    throw new Error('unimplemented');
  }

  /** @param {AtmService} atm */
  enterPin(atm, _pin) {
    throw new Error('unimplemented');
  }

  /**
   * @param {AtmService} atm
   * @param {string} op
   * @param {number[]} args
   */
  selectOperation(atm, _op, _args) {
    throw new Error('unimplemented');
  }

  /** @param {AtmService} atm */
  ejectCard(atm) {
    throw new Error('unimplemented');
  }
}
