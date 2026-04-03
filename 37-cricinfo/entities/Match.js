import { MatchStatus } from '../enums/MatchStatus.js';

export class Match {
  constructor(id, title, venue, teamAId, teamBId) {
    this.id = id;
    this.title = title;
    this.venue = venue;
    this.teamAId = teamAId;
    this.teamBId = teamBId;
    this.status = MatchStatus.SCHEDULED;
    this.scorecardId = null;
  }
}
