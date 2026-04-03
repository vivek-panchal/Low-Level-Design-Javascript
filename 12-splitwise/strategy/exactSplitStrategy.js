import { Split } from '../entities/Split.js';

export const exactSplitStrategy = {
  name: 'EXACT',
  calculateSplits(totalAmount, _paidBy, participants, splitValues) {
    if (!splitValues || participants.length !== splitValues.length) {
      throw new Error('Number of participants and split values must match.');
    }
    const sum = splitValues.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - totalAmount) > 0.01) {
      throw new Error('Sum of exact amounts must equal the total expense amount.');
    }
    return participants.map((u, i) => new Split(u, splitValues[i]));
  },
};
