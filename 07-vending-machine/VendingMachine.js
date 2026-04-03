import { Inventory } from './Inventory.js';
import { Item } from './Item.js';
import {
  IdleState,
  ItemSelectedState,
  HasMoneyState,
  DispensingState,
} from './MachineStates.js';

/**
 * Singleton vending machine — aligned with
 * https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/VendingMachine
 */
export class VendingMachine {
  static _instance = null;

  constructor() {
    this._inventory = new Inventory();
    this._selectedItemCode = null;
    this._balance = 0;
    /** cents collected by operator (sales) */
    this._cashBox = 0;

    this._idleState = new IdleState(this);
    this._itemSelectedState = new ItemSelectedState(this);
    this._hasMoneyState = new HasMoneyState(this);
    this._dispensingState = new DispensingState(this);
    this._currentState = this._idleState;
  }

  static getInstance() {
    if (VendingMachine._instance == null) {
      VendingMachine._instance = new VendingMachine();
    }
    return VendingMachine._instance;
  }

  static resetInstance() {
    VendingMachine._instance = null;
  }

  /** @param {number} coin */
  insertCoin(coin) {
    this._currentState.insertCoin(coin);
  }

  /**
   * @param {string} code
   * @param {string} name
   * @param {number} price
   * @param {number} quantity
   */
  addItem(code, name, price, quantity) {
    const item = new Item(code, name, price);
    this._inventory.addItem(code, item, quantity);
    return item;
  }

  /** @param {string} code @param {number} extra */
  restock(code, extra) {
    this._inventory.restock(code, extra);
  }

  /** Operator collects physical cash from machine (tracks internal tally). */
  collectCash() {
    const v = this._cashBox;
    this._cashBox = 0;
    console.log(`Collected $${(v / 100).toFixed(2)} from cash box.`);
    return v;
  }

  getCashBoxCents() {
    return this._cashBox;
  }

  /** @param {string} code */
  selectItem(code) {
    this._currentState.selectItem(code);
  }

  dispense() {
    this._currentState.dispense();
  }

  refund() {
    this._currentState.refund();
  }

  dispenseItem() {
    if (!this._selectedItemCode) {
      throw new Error('No Item Selected Yet');
    }

    const item = this._inventory.getItem(this._selectedItemCode);
    if (!item) {
      throw new Error('Item Not In Inventory');
    }

    if (this._balance >= item.getPrice()) {
      this._inventory.reduceStock(this._selectedItemCode);
      this._balance -= item.getPrice();
      this._cashBox += item.getPrice();
      console.log('Dispensed: ' + item.getName());
      if (this._balance > 0) {
        console.log('Returning change: ' + this._balance);
      }
    }
    this.resetToIdleState();
    this.setState(this.getIdleState());
  }

  refundBalance() {
    console.log('Refunding: ' + this._balance);
    this._balance = 0;
  }

  resetToIdleState() {
    this._selectedItemCode = null;
    this._balance = 0;
  }

  /** @param {number} value */
  addBalance(value) {
    this._balance += value;
  }

  getIdleState() {
    return this._idleState;
  }

  getItemSelectedState() {
    return this._itemSelectedState;
  }

  getHasMoneyState() {
    return this._hasMoneyState;
  }

  getDispensingState() {
    return this._dispensingState;
  }

  getInventory() {
    return this._inventory;
  }

  getSelectedItem() {
    if (!this._selectedItemCode) {
      throw new Error('No Item Selected Yet');
    }
    const item = this._inventory.getItem(this._selectedItemCode);
    if (!item) throw new Error('Item Not In Inventory');
    return item;
  }

  /** @param {string} code */
  setSelectedItemCode(code) {
    this._selectedItemCode = code;
  }

  getBalance() {
    return this._balance;
  }

  /** @param {object} state */
  setState(state) {
    this._currentState = state;
  }

  getStateLabel() {
    const s = this._currentState;
    if (s === this._idleState) return 'Idle';
    if (s === this._itemSelectedState) return 'ItemSelected';
    if (s === this._hasMoneyState) return 'HasMoney';
    if (s === this._dispensingState) return 'Dispensing';
    return 'Unknown';
  }
}
