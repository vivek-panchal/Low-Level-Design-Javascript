import { Board } from './Board.js';
import { Dice } from './Dice.js';
import { GameStatus } from './GameStatus.js';
import { Player } from './Player.js';

export class Game {
  /**
   * @param {object} opts
   * @param {number} opts.boardSize - last cell number (e.g. 100)
   * @param {import('./BoardEntity.js').BoardEntity[]} opts.entities - snakes + ladders
   * @param {string[]} opts.playerNames
   * @param {Dice} [opts.dice]
   */
  constructor({ boardSize, entities, playerNames, dice }) {
    if (!playerNames || playerNames.length < 2) {
      throw new Error('At least two players required');
    }
    this._boardSize = boardSize;
    this._board = new Board(boardSize, entities);
    this._players = playerNames.map((n) => new Player(n));
    this._dice = dice ?? new Dice(1, 6);
    this._status = GameStatus.NOT_STARTED;
    /** @type {Player | null} */
    this._winner = null;
    /** @type {number} */
    this._moveNumber = 0;
  }

  getStatus() {
    return this._status;
  }

  getWinner() {
    return this._winner;
  }

  getBoard() {
    return this._board;
  }

  /**
   * One roll + move for `player`. Returns true if player rolled 6 and gets another roll (same turn).
   * @param {Player} player
   * @returns {boolean}
   */
  takeTurn(player) {
    this._moveNumber += 1;
    const roll = this._dice.roll();
    console.log(`\n--- Move ${this._moveNumber} | ${player.getName()} ---`);
    console.log(`${player.getName()} rolled ${roll}`);
    console.log(`  (position before roll: ${player.getPosition()})`);

    const current = player.getPosition();
    const next = current + roll;

    if (next > this._boardSize) {
      console.log(`  Overshoot (${next} > ${this._boardSize}) — no move.`);
      return false;
    }

    let landed = next;
    const beforeJump = landed;
    landed = this._board.getFinalPosition(landed);

    if (landed < beforeJump) {
      console.log(`  Snake! ${beforeJump} -> ${landed}`);
    } else if (landed > beforeJump) {
      console.log(`  Ladder! ${beforeJump} -> ${landed}`);
    } else {
      console.log(`  Landed on ${landed}`);
    }

    if (landed === this._boardSize) {
      player.setPosition(landed);
      this._winner = player;
      this._status = GameStatus.FINISHED;
      console.log(`  ${player.getName()} wins!`);
      return false;
    }

    player.setPosition(landed);
    return roll === 6;
  }

  play() {
    this._status = GameStatus.RUNNING;
    console.log(`--- Snake & Ladder: first to exactly ${this._boardSize} wins ---\n`);

    while (this._status === GameStatus.RUNNING) {
      const player = this._players.shift();
      let extraTurn = true;
      while (extraTurn && this._status === GameStatus.RUNNING) {
        extraTurn = this.takeTurn(player);
      }
      if (this._status === GameStatus.RUNNING) {
        this._players.push(player);
      }
    }

    const winnerLine = this._winner ? this._winner.getName() : '—';
    console.log(`\nGame over. Winner: ${winnerLine}`);
  }
}
