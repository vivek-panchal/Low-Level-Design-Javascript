/**
 * State pattern — matches awesome-low-level-design TypeScript states in one module
 * to avoid circular ESM issues between VendingMachine and each state file.
 */
/**
 * @typedef {{
 *   insertCoin: (coin: number) => void,
 *   selectItem: (code: string) => void,
 *   dispense: () => void,
 *   refund: () => void,
 * }} VendingMachineState
 */

export class IdleState {
  /**
   * @param {import('./VendingMachine.js').VendingMachine} machine
   */
  constructor(machine) {
    this.machine = machine;
  }

  /** @param {number} _coin */
  insertCoin(_coin) {
    console.log('Please select the product first');
  }

  /** @param {string} code */
  selectItem(code) {
    if (!this.machine.getInventory().isAvailable(code)) {
      console.log('Item not available.');
      return;
    }
    this.machine.setSelectedItemCode(code);
    this.machine.setState(this.machine.getItemSelectedState());
    console.log('Item Selected = ', code);
  }

  dispense() {
    console.log('Please select the product first');
  }

  refund() {
    console.log('Please select the product first');
  }
}

export class ItemSelectedState {
  /**
   * @param {import('./VendingMachine.js').VendingMachine} machine
   */
  constructor(machine) {
    this.machine = machine;
  }

  /** @param {number} coin */
  insertCoin(coin) {
    const item = this.machine.getSelectedItem();
    const price = item.getPrice();

    this.machine.addBalance(coin);
    console.log('Coin Inserted: ' + coin);

    if (this.machine.getBalance() >= price) {
      console.log('Sufficient money received.');
      this.machine.setState(this.machine.getHasMoneyState());
    }
  }

  /** @param {string} [_code] */
  selectItem(_code) {
    console.log('Item already selected.');
  }

  dispense() {
    console.log('Please insert sufficient money.');
  }

  refund() {
    this.machine.refundBalance();
    this.machine.resetToIdleState();
    this.machine.setState(this.machine.getIdleState());
  }
}

export class HasMoneyState {
  /**
   * @param {import('./VendingMachine.js').VendingMachine} machine
   */
  constructor(machine) {
    this.machine = machine;
  }

  /** @param {number} _coin */
  insertCoin(_coin) {
    console.log('Already received full amount.');
  }

  /** @param {string} [_code] */
  selectItem(_code) {
    console.log('Item already selected.');
  }

  dispense() {
    this.machine.setState(this.machine.getDispensingState());
    this.machine.dispenseItem();
  }

  refund() {
    this.machine.refundBalance();
    this.machine.resetToIdleState();
    this.machine.setState(this.machine.getIdleState());
  }
}

export class DispensingState {
  /**
   * @param {import('./VendingMachine.js').VendingMachine} machine
   */
  constructor(machine) {
    this.machine = machine;
  }

  /** @param {number} _coin */
  insertCoin(_coin) {
    console.log('Currently dispensing. Please wait.');
  }

  /** @param {string} [_code] */
  selectItem(_code) {
    console.log('Currently dispensing. Please wait.');
  }

  dispense() {
    // already triggered by HasMoneyState
  }

  refund() {
    console.log('Dispensing in progress. Refund not allowed.');
  }
}
