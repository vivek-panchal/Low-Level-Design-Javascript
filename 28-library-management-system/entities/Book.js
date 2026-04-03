export class Book {
  constructor(isbn, title, author, publicationYear, totalCopies) {
    this.isbn = isbn;
    this.title = title;
    this.author = author;
    this.publicationYear = publicationYear;
    this.totalCopies = totalCopies;
    this.loanedCount = 0;
  }

  availableCopies() {
    return this.totalCopies - this.loanedCount;
  }
}
