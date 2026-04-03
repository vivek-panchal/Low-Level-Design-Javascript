import { Library } from './Library.js';

/**
 * User: personal shelf (`userLib`) plus optional active book. Bookmarks are keyed by book id.
 */
export class User {
  /**
   * @param {string} id
   * @param {string} name
   */
  constructor(id, name) {
    this.id = id;
    this.name = name;
    /** Personal library (no seeded catalog). */
    this.userLib = new Library({ seed: false });
    /** @type {string | null} */
    this.activeBookId = null;
    /** @type {Map<string, Set<number>>} */
    this.bookmarksByBook = new Map();
  }

  /**
   * @param {import('./Book.js').Book} catalogBook book from the global catalog
   */
  setActiveBook(catalogBook) {
    let shelf = this.userLib.getBook(catalogBook.id);
    if (!shelf) {
      shelf = catalogBook.cloneForUserShelf();
      this.userLib.addBook(shelf);
    }
    this.activeBookId = catalogBook.id;
  }

  getActiveBookId() {
    return this.activeBookId;
  }

  /** @returns {import('./Book.js').Book | null} */
  getActiveBook() {
    if (this.activeBookId == null) return null;
    return this.userLib.getBook(this.activeBookId);
  }

  /**
   * @param {string} bookId
   * @param {number} pageIndex
   */
  toggleBookmark(bookId, pageIndex) {
    let set = this.bookmarksByBook.get(bookId);
    if (!set) {
      set = new Set();
      this.bookmarksByBook.set(bookId, set);
    }
    if (set.has(pageIndex)) {
      set.delete(pageIndex);
      return 'removed';
    }
    set.add(pageIndex);
    return 'added';
  }

  /**
   * @param {string} bookId
   * @returns {number[]}
   */
  getBookmarks(bookId) {
    const set = this.bookmarksByBook.get(bookId);
    if (!set) return [];
    return [...set].sort((a, b) => a - b);
  }
}
