import { newId } from './id.js';

export class Comment {
  /**
   * @param {import('./User.js').User} author
   * @param {string} content
   */
  constructor(author, content) {
    this._id = newId();
    this._author = author;
    this._content = content;
    this._creationDate = new Date();
  }

  getId() {
    return this._id;
  }

  getAuthor() {
    return this._author;
  }

  getContent() {
    return this._content;
  }
}
