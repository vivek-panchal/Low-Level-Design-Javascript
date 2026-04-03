/**
 * Chain-of-responsibility cash dispenser (denominations).
 * Uses bounded search so amounts like $130 work with 50+50+20 (not only greedy).
 */
export class DispenseChain {
  /**
   * @param {number} denomination bill value in dollars
   * @param {number} count how many notes in cassette
   * @param {DispenseChain | null} next
   */
  constructor(denomination, count, next = null) {
    this.denomination = denomination;
    this.count = count;
    this.next = next;
  }

  setNext(next) {
    this.next = next;
    return next;
  }

  canDispense(amount) {
    return DispenseChain.#canDispense(this, amount);
  }

  static #canDispense(node, amount) {
    if (amount === 0) return true;
    if (!node) return false;
    const maxK = Math.min(node.count, Math.floor(amount / node.denomination));
    for (let k = maxK; k >= 0; k--) {
      if (DispenseChain.#canDispense(node.next, amount - k * node.denomination)) return true;
    }
    return false;
  }

  /**
   * @returns {Record<number, number>} denomination -> note count
   */
  dispense(amount) {
    const plan = DispenseChain.#plan(this, amount);
    if (!plan) throw new Error('Cannot dispense amount with available notes');
    DispenseChain.#apply(this, plan);
    return plan;
  }

  static #plan(node, amount) {
    if (amount === 0) return {};
    if (!node) return null;
    const maxK = Math.min(node.count, Math.floor(amount / node.denomination));
    for (let k = maxK; k >= 0; k--) {
      const sub = DispenseChain.#plan(node.next, amount - k * node.denomination);
      if (sub !== null) {
        const out = { ...sub };
        if (k > 0) out[node.denomination] = k + (out[node.denomination] ?? 0);
        return out;
      }
    }
    return null;
  }

  static #apply(node, plan) {
    if (!node) return;
    const used = plan[node.denomination] ?? 0;
    node.count -= used;
    DispenseChain.#apply(node.next, plan);
  }

  snapshot() {
    const out = [];
    let n = this;
    while (n) {
      out.push({ denomination: n.denomination, count: n.count });
      n = n.next;
    }
    return out;
  }
}
