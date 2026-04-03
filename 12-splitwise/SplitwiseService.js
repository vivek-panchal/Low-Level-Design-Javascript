import { User } from './entities/User.js';
import { Group } from './entities/Group.js';
import { Transaction } from './entities/Transaction.js';

export class SplitwiseService {
  static #instance = null;

  static getInstance() {
    if (!SplitwiseService.#instance) {
      SplitwiseService.#instance = new SplitwiseService();
    }
    return SplitwiseService.#instance;
  }

  static resetInstance() {
    SplitwiseService.#instance = null;
  }

  constructor() {
    /** @type {Map<string, import('./entities/User.js').User>} */
    this.users = new Map();
    /** @type {Map<string, import('./entities/Group.js').Group>} */
    this.groups = new Map();
    /** @type {import('./entities/Expense.js').Expense[]} */
    this.expenses = [];
    /** @type {{ payerId: string, payeeId: string, amount: number }[]} */
    this.settlements = [];
  }

  addUser(name, email) {
    const user = new User(name, email);
    this.users.set(user.id, user);
    return user;
  }

  addGroup(name, members) {
    const group = new Group(name, members);
    this.groups.set(group.id, group);
    return group;
  }

  getUser(id) {
    return this.users.get(id);
  }

  getGroup(id) {
    return this.groups.get(id);
  }

  /**
   * @param {import('./entities/Expense.js').Expense} expense
   */
  createExpense(expense) {
    const paidBy = expense.paidBy;
    for (const split of expense.splits) {
      const participant = split.user;
      const amount = split.amount;
      if (paidBy !== participant) {
        paidBy.balanceSheet.adjustBalance(participant, amount);
        participant.balanceSheet.adjustBalance(paidBy, -amount);
      }
    }
    this.expenses.push(expense);
    console.log(
      `Expense '${expense.description}' of amount ${expense.amount} created.`
    );
  }

  settleUp(payerId, payeeId, amount) {
    const payer = this.users.get(payerId);
    const payee = this.users.get(payeeId);
    if (!payer || !payee) throw new Error('User not found');
    console.log(`${payer.name} is settling up ${amount} with ${payee.name}`);
    payee.balanceSheet.adjustBalance(payer, -amount);
    payer.balanceSheet.adjustBalance(payee, amount);
    this.settlements.push({ payerId, payeeId, amount });
  }

  showBalanceSheet(userId) {
    const user = this.users.get(userId);
    if (!user) throw new Error('User not found');
    user.balanceSheet.showBalances();
  }

  simplifyGroupDebts(groupId) {
    const group = this.groups.get(groupId);
    if (!group) throw new Error('Group not found');

    const memberSet = new Set(group.members);
    /** @type {Map<import('./entities/User.js').User, number>} */
    const netBalances = new Map();

    for (const member of group.members) {
      let balance = 0;
      for (const [other, amt] of member.balanceSheet.balances) {
        if (memberSet.has(other)) {
          balance += amt;
        }
      }
      netBalances.set(member, balance);
    }

    const creditors = [...netBalances.entries()]
      .filter(([, v]) => v > 0.01)
      .sort((a, b) => b[1] - a[1]);
    const debtors = [...netBalances.entries()]
      .filter(([, v]) => v < -0.01)
      .sort((a, b) => a[1] - b[1]);

    /** @type {Transaction[]} */
    const transactions = [];
    let i = 0;
    let j = 0;
    while (i < creditors.length && j < debtors.length) {
      const [credUser, credVal] = creditors[i];
      const [debtUser, debtVal] = debtors[j];
      const amountToSettle = Math.min(credVal, -debtVal);
      transactions.push(new Transaction(debtUser, credUser, amountToSettle));

      creditors[i] = [credUser, credVal - amountToSettle];
      debtors[j] = [debtUser, debtVal + amountToSettle];

      if (Math.abs(creditors[i][1]) < 0.01) i += 1;
      if (Math.abs(debtors[j][1]) < 0.01) j += 1;
    }
    return transactions;
  }
}
