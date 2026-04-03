export class Playlist {
  constructor(id, userId, name) {
    this.id = id;
    this.userId = userId;
    this.name = name;
    /** @type {string[]} */
    this.songIds = [];
  }
}
