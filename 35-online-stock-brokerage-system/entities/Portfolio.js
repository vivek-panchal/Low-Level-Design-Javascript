export class Portfolio {
  constructor(accountId) {
    this.accountId = accountId;
    /** @type {Map<string, number>} symbol -> qty */
    this.holdings = new Map();
  }

  add(symbol, qty) {
    this.holdings.set(symbol, (this.holdings.get(symbol) ?? 0) + qty);
  }

  remove(symbol, qty) {
    const cur = this.holdings.get(symbol) ?? 0;
    if (cur < qty) throw new Error('Insufficient stock');
    const next = cur - qty;
    if (next === 0) this.holdings.delete(symbol);
    else this.holdings.set(symbol, next);
  }

  getQty(symbol) {
    return this.holdings.get(symbol) ?? 0;
  }
}
