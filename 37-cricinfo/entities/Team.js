export class Team {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    /** @type {string[]} player ids */
    this.playerIds = [];
  }
}
