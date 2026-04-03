import { Book } from './Book.js';

/**
 * Map-backed catalog or per-user shelf. Global catalog seeds demo books unless `seed: false`.
 */
export class Library {
  /**
   * @param {{ seed?: boolean }} [options]
   */
  constructor(options = {}) {
    /** @type {Map<string, Book>} */
    this._books = new Map();
    if (options.seed !== false) this._seedDemoBooks();
  }

  _seedDemoBooks() {
    const alice = [
      'Chapter I\n\nAlice was beginning to get very tired of sitting by her sister on the bank...',
      '“Curiouser and curiouser!” cried Alice; “now I’m opening out like the largest telescope that ever was!”',
      'She stretched herself up on tiptoe, and peeped over the edge of the mushroom...',
    ];
    const meta = [
      'Design note: separate User, Book, Library, Display, and system facade.',
      'The global Library is the catalog; each User has a personal Library (shelf) with copies.',
      'Bookmarks live on the user; page index lives on the shelf copy (like classic interview code).',
    ];
    this.addBook(
      new Book('alice', 'Alice in Wonderland (excerpt)', 'Lewis Carroll', alice, 'Classic excerpt')
    );
    this.addBook(
      new Book('lld-notes', 'LLD — Online Book Reader', 'Practice', meta, 'Interview notes')
    );
    this.addBook(
      new Book(
        'short',
        'One Page Story',
        'Demo',
        ['The entire story fits on this single page. The end.'],
        'Minimal'
      )
    );
  }

  /** @param {Book} book */
  addBook(book) {
    this._books.set(book.id, book);
  }

  /** @param {string} id */
  getBook(id) {
    return this._books.get(id) ?? null;
  }

  /** Alias matching common interview naming. */
  find(id) {
    return this.getBook(id);
  }

  /** @returns {Book[]} */
  listBooks() {
    return [...this._books.values()];
  }

  /** @param {string} id */
  remove(id) {
    return this._books.delete(id);
  }
}
