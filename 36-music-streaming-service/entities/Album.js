export class Album {
  constructor(id, title, artistId) {
    this.id = id;
    this.title = title;
    this.artistId = artistId;
    /** @type {string[]} */
    this.songIds = [];
  }
}
