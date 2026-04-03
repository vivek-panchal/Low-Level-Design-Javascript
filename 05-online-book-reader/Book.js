/**
 * Book: catalog metadata + page content. Each user gets a shelf copy with its own reading position.
 */
export class Book {
  /**
   * @param {string} id
   * @param {string} title
   * @param {string} author
   * @param {string[]} pages one string per page
   * @param {string} [details] short description (interview POJO field)
   */
  constructor(id, title, author, pages, details = '') {
    if (!pages?.length) throw new Error('Book must have at least one page');
    this.id = id;
    this.title = title;
    this.author = author;
    this.details = details;
    this.pages = pages;
    /** 0-based; updated by Display when turning pages (per shelf copy). */
    this.currentPageIndex = 0;
  }

  get pageCount() {
    return this.pages.length;
  }

  /**
   * @param {number} index 0-based
   */
  getPage(index) {
    if (index < 0 || index >= this.pages.length) return null;
    return this.pages[index];
  }

  /**
   * Shelf copy for a user's library (same content, reading position reset).
   * @returns {Book}
   */
  cloneForUserShelf() {
    const b = new Book(this.id, this.title, this.author, [...this.pages], this.details);
    b.currentPageIndex = 0;
    return b;
  }
}
