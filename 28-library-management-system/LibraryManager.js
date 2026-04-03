import { Book } from './entities/Book.js';
import { Member } from './entities/Member.js';
import { Loan } from './entities/Loan.js';

export class LibraryManager {
  static #instance;

  static getInstance() {
    if (!LibraryManager.#instance) LibraryManager.#instance = new LibraryManager();
    return LibraryManager.#instance;
  }

  static resetInstance() {
    LibraryManager.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Book>} */
    this.books = new Map();
    /** @type {Map<string, Member>} */
    this.members = new Map();
    /** @type {Map<string, Loan>} */
    this.loans = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
    this.maxBooksPerMember = 3;
    this.loanDurationDays = 14;
  }

  addBook(isbn, title, author, year, copies = 1) {
    if (this.books.has(isbn)) throw new Error('ISBN exists');
    const b = new Book(isbn, title, author, year, copies);
    this.books.set(isbn, b);
    return b;
  }

  updateBook(isbn, patch) {
    const b = this.#book(isbn);
    if (patch.title != null) b.title = patch.title;
    if (patch.author != null) b.author = patch.author;
    if (patch.totalCopies != null) {
      if (patch.totalCopies < b.loanedCount) throw new Error('Cannot shrink below loaned');
      b.totalCopies = patch.totalCopies;
    }
    return b;
  }

  removeBook(isbn) {
    const b = this.#book(isbn);
    if (b.loanedCount > 0) throw new Error('Has active loans');
    this.books.delete(isbn);
  }

  registerMember(name, contact) {
    const m = new Member(this.id('m'), name, contact);
    this.members.set(m.id, m);
    return m;
  }

  unregisterMember(memberId) {
    const m = this.#member(memberId);
    if (m.activeLoans.length) throw new Error('Return books first');
    this.members.delete(memberId);
  }

  borrowBook(memberId, isbn, fromDay) {
    const m = this.#member(memberId);
    const b = this.#book(isbn);
    if (m.activeLoans.length >= this.maxBooksPerMember) throw new Error('Borrow limit reached');
    if (b.availableCopies() <= 0) throw new Error('No copies available');
    const due = this.#addDays(fromDay, this.loanDurationDays);
    const loan = new Loan(this.id('loan'), m.id, isbn, due);
    b.loanedCount++;
    m.activeLoans.push(loan);
    this.loans.set(loan.id, loan);
    return loan;
  }

  returnBook(memberId, loanId) {
    const m = this.#member(memberId);
    const loan = this.loans.get(loanId);
    if (!loan || loan.memberId !== m.id) throw new Error('Invalid loan');
    const b = this.#book(loan.isbn);
    b.loanedCount--;
    m.activeLoans = m.activeLoans.filter((l) => l.id !== loanId);
    this.loans.delete(loanId);
    return loan;
  }

  searchBooks(keyword) {
    const k = keyword.toLowerCase();
    return [...this.books.values()].filter(
      (b) => b.title.toLowerCase().includes(k) || b.author.toLowerCase().includes(k) || b.isbn.includes(k)
    );
  }

  #book(isbn) {
    const b = this.books.get(isbn);
    if (!b) throw new Error('Book not found');
    return b;
  }

  #member(id) {
    const m = this.members.get(id);
    if (!m) throw new Error('Member not found');
    return m;
  }

  #addDays(yyyyMmDd, n) {
    const d = new Date(`${yyyyMmDd}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
}
