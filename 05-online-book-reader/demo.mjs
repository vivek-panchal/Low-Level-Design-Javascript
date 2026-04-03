/**
 * Non-interactive demo: two users share the catalog, open the same book, turn pages.
 * Mirrors the flow of common interview driver programs (see README).
 */
import { OnlineReaderSystem } from './OnlineReaderSystem.js';
import { User } from './User.js';

function log(msg) {
  console.log(msg);
}

const sys = new OnlineReaderSystem();
const lib = sys.getLibrary();

const dsBook = lib.getBook('lld-notes') ?? lib.listBooks()[0];
const algoBook = lib.getBook('alice') ?? lib.listBooks()[1];

const user1 = new User('1', 'Ram');
const user2 = new User('2', 'Gopal');

sys.getUserManager().addUser(user1);
sys.getUserManager().registerName(user1);
sys.getUserManager().addUser(user2);
sys.getUserManager().registerName(user2);

log('\n--- User Ram: open book, turn pages ---\n');
sys.currentUser = user1;
sys.addActiveUser(user1);
sys.setActiveBook(user1, algoBook);
let d = sys.getDisplay(user1);
log(
  `Ram after open: page ${(user1.getActiveBook()?.currentPageIndex ?? 0) + 1} / ${user1.getActiveBook()?.pageCount}`
);
d.turnPageForward();
log(`  turnPageForward → page ${(user1.getActiveBook()?.currentPageIndex ?? 0) + 1}`);
d.turnPageForward();
log(`  turnPageForward → page ${(user1.getActiveBook()?.currentPageIndex ?? 0) + 1}`);
d.turnPageBackward();
log(`  turnPageBackward → page ${(user1.getActiveBook()?.currentPageIndex ?? 0) + 1}`);

log('\n--- User Gopal: same catalog book, independent shelf copy ---\n');
sys.currentUser = user2;
sys.addActiveUser(user2);
sys.setActiveBook(user2, algoBook);
d = sys.getDisplay(user2);
log(
  `Gopal after open (fresh shelf copy): page ${(user2.getActiveBook()?.currentPageIndex ?? 0) + 1} / ${user2.getActiveBook()?.pageCount}`
);
d.turnPageForward();
d.turnPageForward();
d.turnPageBackward();
log(`Gopal ends at page ${(user2.getActiveBook()?.currentPageIndex ?? 0) + 1}`);

log('\n--- Back to Ram: resume where shelf copy left off ---\n');
sys.currentUser = user1;
sys.addActiveUser(user1);
sys.setActiveBook(user1, algoBook);
d = sys.getDisplay(user1);
log(`Ram active book page index (0-based): ${user1.getActiveBook()?.currentPageIndex ?? 'n/a'}`);
d.turnPageForward();
d.turnPageForward();
d.turnPageBackward();
log(`Ram ends at page ${(user1.getActiveBook()?.currentPageIndex ?? 0) + 1}`);

log('\nDemo done. Run `node index.js` for the full terminal UI.\n');
