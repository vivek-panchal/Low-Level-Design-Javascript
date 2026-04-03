/** Tracks outcomes across games (session-level). */
export class GameStats {
  constructor() {
    this.gamesPlayed = 0;
    this.wins = 0;
    this.losses = 0;
  }

  recordWin() {
    this.gamesPlayed += 1;
    this.wins += 1;
  }

  recordLoss() {
    this.gamesPlayed += 1;
    this.losses += 1;
  }

  summaryLine() {
    if (this.gamesPlayed === 0) return 'Stats: no finished games yet.';
    const pct = ((this.wins / this.gamesPlayed) * 100).toFixed(1);
    return `Stats: ${this.gamesPlayed} games — ${this.wins} wins, ${this.losses} losses (${pct}% win rate)`;
  }
}
