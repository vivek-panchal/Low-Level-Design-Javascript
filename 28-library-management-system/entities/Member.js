export class Member {
  constructor(id, name, contact) {
    this.id = id;
    this.name = name;
    this.contact = contact;
    /** @type {import('./Loan.js').Loan[]} */
    this.activeLoans = [];
  }
}
