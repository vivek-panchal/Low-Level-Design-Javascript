export class StreamUser {
  constructor(id, username, password) {
    this.id = id;
    this.username = username;
    this.password = password;
    /** @type {string[]} playlist ids */
    this.playlistIds = [];
    /** @type {string[]} listened song ids (history) */
    this.history = [];
  }
}
