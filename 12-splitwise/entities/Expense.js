import { randomUUID } from 'crypto';

export class Expense {
  /**
   * @param {ExpenseBuilder} builder
   */
  constructor(builder) {
    this.id = builder.id ?? randomUUID();
    this.description = builder.description;
    this.amount = builder.amount;
    this.paidBy = builder.paidBy;
    this.timestamp = new Date();
    this.splits = builder.splitStrategy.calculateSplits(
      builder.amount,
      builder.paidBy,
      builder.participants,
      builder.splitValues ?? []
    );
  }
}

export class ExpenseBuilder {
  constructor() {
    this.id = undefined;
    this.description = '';
    this.amount = 0;
    /** @type {import('./User.js').User | null} */
    this.paidBy = null;
    /** @type {import('./User.js').User[]} */
    this.participants = [];
    this.splitStrategy = null;
    /** @type {number[] | undefined} */
    this.splitValues = undefined;
  }

  setId(id) {
    this.id = id;
    return this;
  }

  setDescription(description) {
    this.description = description;
    return this;
  }

  setAmount(amount) {
    this.amount = amount;
    return this;
  }

  setPaidBy(paidBy) {
    this.paidBy = paidBy;
    return this;
  }

  setParticipants(participants) {
    this.participants = participants;
    return this;
  }

  setSplitStrategy(splitStrategy) {
    this.splitStrategy = splitStrategy;
    return this;
  }

  setSplitValues(splitValues) {
    this.splitValues = splitValues;
    return this;
  }

  build() {
    if (!this.splitStrategy) {
      throw new Error('Split strategy is required.');
    }
    return new Expense(this);
  }
}
