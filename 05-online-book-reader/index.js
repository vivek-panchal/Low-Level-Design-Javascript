/**
 * Terminal Online Book Reader — LLD-style `OnlineReaderSystem` + readline.
 */
import readline from 'readline';
import { OnlineReaderSystem } from './OnlineReaderSystem.js';
import { clearAndHeader, formatReaderScreen, printHelp } from './TerminalView.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

/** @param {import('./OnlineReaderSystem.js').OnlineReaderSystem} system */
function redraw(system) {
  clearAndHeader('📖  ONLINE BOOK READER');
  console.log(formatReaderScreen(system));
  console.log(
    '\nCommands: register · login · books · open · n/p · g · mark · marks · close · h · q\n'
  );
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const system = new OnlineReaderSystem();
  redraw(system);

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;

      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit' || cmd === 'exit') {
        console.log('Bye.');
        running = false;
        continue;
      }

      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }

      if (cmd === 'register' || cmd === 'reg') {
        const name = parts.slice(1).join(' ').trim();
        const r = system.register(name);
        if (!r.ok) {
          if (r.reason === 'empty') console.log('Usage: register <name>');
          else if (r.reason === 'exists') console.log('That name is already registered. Try login.');
        } else console.log(`Registered and signed in as ${r.user.name}.`);
        redraw(system);
        continue;
      }

      if (cmd === 'login') {
        const name = parts.slice(1).join(' ').trim();
        const r = system.login(name);
        if (!r.ok) {
          if (!name) console.log('Usage: login <name>');
          else console.log('Unknown user. Use register <name> first.');
        } else console.log(`Signed in as ${r.user.name}.`);
        redraw(system);
        continue;
      }

      if (cmd === 'whoami') {
        console.log(system.currentUser ? system.currentUser.name : '(not signed in)');
        continue;
      }

      if (cmd === 'books' || cmd === 'ls' || cmd === 'list') {
        const list = system.getLibrary().listBooks();
        console.log('Catalog:\n');
        for (const b of list) {
          console.log(`  ${b.id.padEnd(12)}  ${b.title}  (${b.pageCount} pp.)`);
        }
        console.log('');
        continue;
      }

      if (cmd === 'open') {
        const bookId = parts[1];
        const pageArg = parts[2] != null ? parseInt(parts[2], 10) : null;
        if (!bookId) {
          console.log('Usage: open <bookId> [page]');
          continue;
        }
        const startPage =
          pageArg != null && Number.isInteger(pageArg) && pageArg >= 1 ? pageArg : undefined;
        const r = system.openBook(bookId, startPage);
        if (!r.ok) {
          if (r.reason === 'auth') console.log('Sign in with register or login first.');
          else if (r.reason === 'missing') console.log('Unknown book id. Try: books');
        }
        redraw(system);
        continue;
      }

      if (cmd === 'close') {
        system.closeBook();
        redraw(system);
        continue;
      }

      if (!system.requireUser()) {
        console.log('Sign in first: register <name> or login <name>');
        continue;
      }

      const display = system.getDisplay(system.currentUser);

      if (cmd === 'n' || cmd === 'next') {
        if (system.currentUser.getActiveBookId() == null) {
          console.log('Open a book first: open <id>');
          continue;
        }
        const r = display.turnPageForward();
        if (r.ok === false && r.reason === 'end') console.log('Already on last page.');
        redraw(system);
        continue;
      }

      if (cmd === 'p' || cmd === 'prev' || cmd === 'b') {
        if (system.currentUser.getActiveBookId() == null) {
          console.log('Open a book first: open <id>');
          continue;
        }
        const r = display.turnPageBackward();
        if (r.ok === false && r.reason === 'start') console.log('Already on first page.');
        redraw(system);
        continue;
      }

      if (cmd === 'g' || cmd === 'goto') {
        if (system.currentUser.getActiveBookId() == null) {
          console.log('Open a book first: open <id>');
          continue;
        }
        const n = parseInt(parts[1], 10);
        if (!Number.isInteger(n)) {
          console.log('Usage: g <page>  (1-based)');
          continue;
        }
        const r = display.gotoOneBased(n);
        if (r.ok === false && r.reason === 'invalid') {
          const book = system.currentUser.getActiveBook();
          console.log(`Page must be 1–${book?.pageCount ?? '?'}.`);
        }
        redraw(system);
        continue;
      }

      if (cmd === 'mark' || cmd === 'bookmark') {
        if (system.currentUser.getActiveBookId() == null) {
          console.log('Open a book first.');
          continue;
        }
        const book = system.currentUser.getActiveBook();
        if (!book) continue;
        const r = system.toggleBookmark(book.id, book.currentPageIndex);
        if (r.ok) console.log(r.action === 'added' ? 'Bookmark added.' : 'Bookmark removed.');
        redraw(system);
        continue;
      }

      if (cmd === 'marks' || cmd === 'bookmarks') {
        if (system.currentUser.getActiveBookId() == null) {
          console.log('Open a book first.');
          continue;
        }
        const book = system.currentUser.getActiveBook();
        if (!book) continue;
        const bm = system.currentUser.getBookmarks(book.id);
        if (!bm.length) console.log('No bookmarks in this book.');
        else console.log('Bookmarked pages:', bm.map((p) => p + 1).join(', '));
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
