import { Split } from '../entities/Split.js';

export const equalSplitStrategy = {
  name: 'EQUAL',
  calculateSplits(totalAmount, _paidBy, participants, _splitValues) {
    const n = participants.length;
    if (n === 0) throw new Error('Equal split requires at least one participant.');
    const per = totalAmount / n;
    return participants.map((u) => new Split(u, per));
  },
};
