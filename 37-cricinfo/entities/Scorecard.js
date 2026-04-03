export class Scorecard {
  constructor(matchId) {
    this.matchId = matchId;
    /** @type {import('./Innings.js').Innings[]} */
    this.innings = [];
  }
}
