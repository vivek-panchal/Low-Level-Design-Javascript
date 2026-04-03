import { randomUUID } from 'crypto';
import { BalanceSheet } from './BalanceSheet.js';

export class User {
  constructor(name, email) {
    this.id = randomUUID();
    this.name = name;
    this.email = email;
    this.balanceSheet = new BalanceSheet(this);
  }
}
