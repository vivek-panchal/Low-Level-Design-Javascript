export class Loan {
  constructor(id, memberId, isbn, dueDay) {
    this.id = id;
    this.memberId = memberId;
    this.isbn = isbn;
    this.dueDay = dueDay;
    this.borrowedAt = Date.now();
  }
}
