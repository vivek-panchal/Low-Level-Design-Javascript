import { LibraryManager } from './LibraryManager.js';

LibraryManager.resetInstance();
const lib = LibraryManager.getInstance();
lib.addBook('978-1', 'Clean Code', 'Martin', 2008, 2);
const m = lib.registerMember('Sam', 'sam@x.com');
const loan = lib.borrowBook(m.id, '978-1', '2026-01-01');
console.log('Loan:', loan);
console.log('Search:', lib.searchBooks('clean'));
lib.returnBook(m.id, loan.id);
console.log('Available:', lib.searchBooks('978'));
