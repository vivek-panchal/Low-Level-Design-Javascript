import { Account } from './entities/Account.js';
import { Stock } from './entities/Stock.js';
import { Portfolio } from './entities/Portfolio.js';
import { Order } from './entities/Order.js';
import { OrderStatus } from './enums/OrderStatus.js';

export class StockBrokerService {
  static #instance;

  static getInstance() {
    if (!StockBrokerService.#instance) StockBrokerService.#instance = new StockBrokerService();
    return StockBrokerService.#instance;
  }

  static resetInstance() {
    StockBrokerService.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Account>} */
    this.accounts = new Map();
    /** @type {Map<string, Portfolio>} */
    this.portfolios = new Map();
    /** @type {Map<string, Stock>} */
    this.stocks = new Map();
    /** @type {Map<string, Order>} */
    this.orders = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  createAccount(userId) {
    for (const a of this.accounts.values()) {
      if (a.userId === userId) throw new Error('Account already exists for this user');
    }
    const acc = new Account(this.id('acc'), userId);
    this.accounts.set(acc.id, acc);
    this.portfolios.set(acc.id, new Portfolio(acc.id));
    return acc;
  }

  deposit(accountId, amount) {
    return this.#acc(accountId).deposit(amount);
  }

  addStock(symbol, name, price) {
    const s = new Stock(symbol, name, price);
    this.stocks.set(symbol, s);
    return s;
  }

  updateQuote(symbol, price) {
    const s = this.#stk(symbol);
    s.updatePrice(price);
    return s;
  }

  getQuote(symbol) {
    return this.#stk(symbol);
  }

  placeBuyOrder(accountId, symbol, qty, limitPrice) {
    const order = new Order(this.id('ord'), accountId, symbol, qty, limitPrice, 'BUY');
    this.orders.set(order.id, order);
    this.tryExecute(order);
    return order;
  }

  placeSellOrder(accountId, symbol, qty, limitPrice) {
    const order = new Order(this.id('ord'), accountId, symbol, qty, limitPrice, 'SELL');
    this.orders.set(order.id, order);
    this.tryExecute(order);
    return order;
  }

  tryExecute(order) {
    if (order.status !== OrderStatus.PENDING) return;
    const stock = this.stocks.get(order.symbol);
    if (!stock) {
      order.status = OrderStatus.REJECTED;
      return;
    }
    const px = stock.price;
    if (order.side === 'BUY') {
      if (px > order.limitPrice) return;
      const cost = px * order.qty;
      const acc = this.#acc(order.accountId);
      const pf = this.portfolios.get(order.accountId);
      try {
        acc.withdraw(cost);
      } catch {
        order.status = OrderStatus.REJECTED;
        return;
      }
      pf.add(order.symbol, order.qty);
      order.status = OrderStatus.EXECUTED;
      order.executedPrice = px;
    } else {
      if (px < order.limitPrice) return;
      const pf = this.portfolios.get(order.accountId);
      try {
        pf.remove(order.symbol, order.qty);
      } catch {
        order.status = OrderStatus.REJECTED;
        return;
      }
      const proceeds = px * order.qty;
      this.#acc(order.accountId).deposit(proceeds);
      order.status = OrderStatus.EXECUTED;
      order.executedPrice = px;
    }
  }

  getPortfolio(accountId) {
    this.#acc(accountId);
    return this.portfolios.get(accountId);
  }

  #acc(id) {
    const x = this.accounts.get(id);
    if (!x) throw new Error('Account not found');
    return x;
  }

  #stk(sym) {
    const x = this.stocks.get(sym);
    if (!x) throw new Error('Unknown symbol');
    return x;
  }
}
