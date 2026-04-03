import { Split } from '../entities/Split.js';

export const percentageSplitStrategy = {
  name: 'PERCENTAGE',
  calculateSplits(totalAmount, _paidBy, participants, splitValues) {
    if (!splitValues || participants.length !== splitValues.length) {
      throw new Error('Number of participants and split values must match.');
    }
    const sum = splitValues.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 100) > 0.01) {
      throw new Error('Sum of percentages must be 100.');
    }
    return participants.map((u, i) => {
      const amount = (totalAmount * splitValues[i]) / 100;
      return new Split(u, amount);
    });
  },
};
