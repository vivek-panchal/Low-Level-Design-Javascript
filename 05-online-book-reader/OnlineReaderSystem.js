import { Library } from './Library.js';
import { UserManager } from './UserManager.js';
import { User } from './User.js';
import { Display } from './Display.js';

/**
 * Facade: global catalog, user registry, active sessions, shared Display.
 * Same responsibility as interview `OnlineReaderSystem`.
 */
export class OnlineReaderSystem {
  constructor() {
    this.library = new Library();
    this.userManager = new UserManager();
    this.display = new Display();
    /** @type {Map<string, import('./User.js').User>} user id -> user */
    this.activeUsers = new Map();
    let uid = 1;
    this._nextUserId = () => `u${uid++}`;
    /** @type {import('./User.js').User | null} terminal session */
    this.currentUser = null;
  }

  getLibrary() {
    return this.library;
  }

  getUserManager() {
    return this.userManager;
  }

  getDisplay(user) {
    if (!this.activeUsers.has(user.id)) this.activeUsers.set(user.id, user);
    this.display.setActiveUser(user);
    return this.display;
  }

  /** @param {import('./User.js').User} user */
  getActiveBook(user) {
    const u = this.activeUsers.get(user.id);
    if (!u) return null;
    return u.getActiveBook();
  }

  /**
   * @param {import('./User.js').User} user
   * @param {import('./Book.js').Book} catalogBook from `this.library`
   */
  setActiveBook(user, catalogBook) {
    if (!this.activeUsers.has(user.id)) this.activeUsers.set(user.id, user);
    user.setActiveBook(catalogBook);
    this.display.displayBook(user);
  }

  /** @param {import('./User.js').User} user */
  addActiveUser(user) {
    if (!this.activeUsers.has(user.id)) this.activeUsers.set(user.id, user);
    this.display.displayUser(user);
    return true;
  }

  /** @param {import('./User.js').User} user */
  removeActiveUser(user) {
    if (!this.activeUsers.has(user.id)) {
      console.log('User is not active!');
      return false;
    }
    this.activeUsers.delete(user.id);
    return true;
  }

  /**
   * @param {string} name
   * @returns {{ ok: boolean, user?: User, reason?: string }}
   */
  register(name) {
    const key = this.userManager.resolveNameKey(name);
    if (!key) return { ok: false, reason: 'empty' };
    if (this.userManager.findByNameKey(key)) return { ok: false, reason: 'exists' };
    const user = new User(this._nextUserId(), name.trim());
    this.userManager.addUser(user);
    this.userManager.registerName(user);
    this.addActiveUser(user);
    this.currentUser = user;
    return { ok: true, user };
  }

  /**
   * @param {string} name
   */
  login(name) {
    const key = this.userManager.resolveNameKey(name);
    const user = this.userManager.findByNameKey(key);
    if (!user) return { ok: false, reason: 'unknown' };
    this.addActiveUser(user);
    this.currentUser = user;
    return { ok: true, user };
  }

  requireUser() {
    return this.currentUser !== null;
  }

  /**
   * @param {string} bookId
   * @param {number} [startPageOneBased]
   */
  openBook(bookId, startPageOneBased) {
    if (!this.currentUser) return { ok: false, reason: 'auth' };
    const catalogBook = this.library.getBook(bookId);
    if (!catalogBook) return { ok: false, reason: 'missing' };
    this.setActiveBook(this.currentUser, catalogBook);
    if (startPageOneBased != null && Number.isInteger(startPageOneBased) && startPageOneBased >= 1) {
      this.display.gotoOneBased(startPageOneBased);
    }
    return { ok: true };
  }

  closeBook() {
    if (this.currentUser) this.currentUser.activeBookId = null;
  }

  /**
   * @param {string} bookId
   * @param {number} pageIndex 0-based
   */
  toggleBookmark(bookId, pageIndex) {
    if (!this.currentUser) return { ok: false, reason: 'auth' };
    const book = this.library.getBook(bookId);
    if (!book) return { ok: false, reason: 'missing' };
    if (pageIndex < 0 || pageIndex >= book.pageCount) return { ok: false, reason: 'range' };
    const action = this.currentUser.toggleBookmark(bookId, pageIndex);
    return { ok: true, action };
  }
}
