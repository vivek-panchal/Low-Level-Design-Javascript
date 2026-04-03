/**
 * Per-user ledger: keys are other users; values are net balance from this owner's perspective.
 * Positive: the other user owes the owner. Negative: the owner owes the other user.
 */
export class BalanceSheet {
  constructor(owner) {
    this.owner = owner;
    /** @type {Map<import('./User.js').User, number>} */
    this.balances = new Map();
  }

  adjustBalance(otherUser, amount) {
    if (this.owner === otherUser) return;
    const next = (this.balances.get(otherUser) ?? 0) + amount;
    if (Math.abs(next) < 1e-9) {
      this.balances.delete(otherUser);
    } else {
      this.balances.set(otherUser, next);
    }
  }

  showBalances() {
    console.log(`--- Balance Sheet for ${this.owner.name} ---`);
    if (this.balances.size === 0) {
      console.log('All settled up!');
      return;
    }
    let totalOwedToMe = 0;
    let totalIOwe = 0;
    for (const [otherUser, amount] of this.balances) {
      if (amount > 0.01) {
        console.log(`${otherUser.name} owes ${this.owner.name} $${amount.toFixed(2)}`);
        totalOwedToMe += amount;
      } else if (amount < -0.01) {
        console.log(`${this.owner.name} owes ${otherUser.name} $${(-amount).toFixed(2)}`);
        totalIOwe += -amount;
      }
    }
    console.log(`Total Owed to ${this.owner.name}: $${totalOwedToMe.toFixed(2)}`);
    console.log(`Total ${this.owner.name} Owes: $${totalIOwe.toFixed(2)}`);
    console.log('---------------------------------');
  }
}
