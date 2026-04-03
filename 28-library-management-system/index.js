import readline from 'readline';
import { LibraryManager } from './LibraryManager.js';

async function main() {
  let lib = LibraryManager.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Library LLD: addbook, member, borrow, return, search, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        LibraryManager.resetInstance();
        lib = LibraryManager.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'addbook')
        console.log(lib.addBook(p[1], p.slice(2, -2).join(' '), p[p.length - 2], Number(p[p.length - 1])), '\n');
      else if (p[0] === 'member') console.log(lib.registerMember(p[1], p[2]), '\n');
      else if (p[0] === 'borrow') console.log(lib.borrowBook(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'return') console.log(lib.returnBook(p[1], p[2]), '\n');
      else if (p[0] === 'search') console.log(lib.searchBooks(p.slice(1).join(' ')), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
