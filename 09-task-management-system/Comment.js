import { newId } from './id.js';

export class Comment {
  /**
   * @param {string} content
   * @param {import('./User.js').User} author
   */
  constructor(content, author) {
    this._id = newId();
    this._content = content;
    this._author = author;
    this._timestamp = new Date();
  }

  getAuthor() {
    return this._author;
  }

  getContent() {
    return this._content;
  }

  getTimestamp() {
    return this._timestamp;
  }
}
