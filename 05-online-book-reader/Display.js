import { PageLayout } from './PageLayout.js';

/**
 * Presentation + page turns: holds active user, syncs with user's shelf copy of the book.
 * Matches interview `Display`: setActiveUser, displayBook, turnPageForward / turnPageBackward, refresh*.
 */
export class Display {
  constructor() {
    /** @type {import('./User.js').User | null} */
    this.activeUser = null;
  }

  /** @param {import('./User.js').User} user */
  setActiveUser(user) {
    this.activeUser = user;
  }

  /** @param {import('./User.js').User} user */
  displayUser(user) {
    this.activeUser = user;
    this.refreshUsername();
  }

  /**
   * After system sets user's active book, refresh chrome + page.
   * @param {import('./User.js').User} user
   */
  displayBook(user) {
    this.activeUser = user;
    const book = user.getActiveBook();
    if (!book) return;
    this.refreshTitle();
    this.refreshDetails();
    this.refreshPage();
  }

  turnPageForward() {
    const book = this.activeUser?.getActiveBook();
    if (!book) return { ok: false, reason: 'no_book' };
    if (book.currentPageIndex < book.pageCount - 1) {
      book.currentPageIndex += 1;
      this.refreshPage();
      return { ok: true };
    }
    return { ok: false, reason: 'end' };
  }

  turnPageBackward() {
    const book = this.activeUser?.getActiveBook();
    if (!book) return { ok: false, reason: 'no_book' };
    if (book.currentPageIndex > 0) {
      book.currentPageIndex -= 1;
      this.refreshPage();
      return { ok: true };
    }
    return { ok: false, reason: 'start' };
  }

  /** @param {number} oneBased 1-based page */
  gotoOneBased(oneBased) {
    const book = this.activeUser?.getActiveBook();
    if (!book) return { ok: false, reason: 'no_book' };
    const n = oneBased;
    if (!Number.isInteger(n) || n < 1 || n > book.pageCount) return { ok: false, reason: 'invalid' };
    book.currentPageIndex = n - 1;
    this.refreshPage();
    return { ok: true };
  }

  /** Hooks for a real UI; terminal app uses `TerminalView` instead of printing here. */
  refreshUsername() {}

  refreshTitle() {}

  refreshDetails() {}

  refreshPage() {}

  /**
   * Lines for TUI (no side effects).
   * @param {import('./User.js').User} user
   */
  static pageLinesForUser(user) {
    const book = user.getActiveBook();
    if (!book) return [];
    return PageLayout.formatPageLines(book, book.currentPageIndex);
  }
}
