import { Team } from './entities/Team.js';
import { Player } from './entities/Player.js';
import { Match } from './entities/Match.js';
import { Scorecard } from './entities/Scorecard.js';
import { Innings } from './entities/Innings.js';
import { Over } from './entities/Over.js';
import { Ball } from './entities/Ball.js';
import { MatchStatus } from './enums/MatchStatus.js';

export class CricinfoSystem {
  static #instance;

  static getInstance() {
    if (!CricinfoSystem.#instance) CricinfoSystem.#instance = new CricinfoSystem();
    return CricinfoSystem.#instance;
  }

  static resetInstance() {
    CricinfoSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Team>} */
    this.teams = new Map();
    /** @type {Map<string, Player>} */
    this.players = new Map();
    /** @type {Map<string, Match>} */
    this.matches = new Map();
    /** @type {Map<string, Scorecard>} */
    this.scorecards = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  addTeam(name) {
    const t = new Team(this.id('team'), name);
    this.teams.set(t.id, t);
    return t;
  }

  addPlayer(teamId, name, role) {
    const team = this.#team(teamId);
    const pl = new Player(this.id('pl'), name, role);
    this.players.set(pl.id, pl);
    team.playerIds.push(pl.id);
    return pl;
  }

  scheduleMatch(title, venue, teamAId, teamBId) {
    this.#team(teamAId);
    this.#team(teamBId);
    const m = new Match(this.id('m'), title, venue, teamAId, teamBId);
    this.matches.set(m.id, m);
    const sc = new Scorecard(m.id);
    this.scorecards.set(m.id, sc);
    m.scorecardId = m.id;
    return m;
  }

  startMatch(matchId, battingTeamId, bowlingTeamId) {
    const m = this.#match(matchId);
    if (m.status !== MatchStatus.SCHEDULED) throw new Error('Match already started or completed');
    m.status = MatchStatus.LIVE;
    const sc = this.scorecards.get(matchId);
    const inn = new Innings(this.id('inn'), battingTeamId, bowlingTeamId);
    inn.overs.push(new Over(0));
    sc.innings.push(inn);
    return m;
  }

  addBall(matchId, batsmanId, bowlerId, runs, isWicket, commentary) {
    const m = this.#match(matchId);
    if (m.status !== MatchStatus.LIVE) throw new Error('Match not live');
    const sc = this.scorecards.get(matchId);
    const inn = sc.innings[sc.innings.length - 1];
    let currentOver = inn.overs[inn.overs.length - 1];
    if (currentOver.balls.length >= 6) {
      currentOver = new Over(inn.overs.length);
      inn.overs.push(currentOver);
    }
    const ballNo = currentOver.balls.length + 1;
    const ball = new Ball(currentOver.index, ballNo, batsmanId, bowlerId, runs, !!isWicket, commentary);
    currentOver.balls.push(ball);
    inn.totalRuns += runs;
    if (isWicket) inn.wickets++;
    return ball;
  }

  completeMatch(matchId) {
    const m = this.#match(matchId);
    if (m.status !== MatchStatus.LIVE) throw new Error('Match is not live');
    m.status = MatchStatus.COMPLETED;
    return m;
  }

  searchMatches(keyword) {
    const k = keyword.toLowerCase();
    return [...this.matches.values()].filter(
      (m) => m.title.toLowerCase().includes(k) || m.venue.toLowerCase().includes(k)
    );
  }

  getScorecard(matchId) {
    return this.scorecards.get(this.#match(matchId).id);
  }

  #team(id) {
    const x = this.teams.get(id);
    if (!x) throw new Error('Team not found');
    return x;
  }

  #match(id) {
    const x = this.matches.get(id);
    if (!x) throw new Error('Match not found');
    return x;
  }
}
