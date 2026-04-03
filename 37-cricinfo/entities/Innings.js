export class Innings {
  constructor(id, battingTeamId, bowlingTeamId) {
    this.id = id;
    this.battingTeamId = battingTeamId;
    this.bowlingTeamId = bowlingTeamId;
    /** @type {import('./Over.js').Over[]} */
    this.overs = [];
    this.totalRuns = 0;
    this.wickets = 0;
  }
}
