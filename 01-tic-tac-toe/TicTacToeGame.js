import { Board } from './Board.js';
import { Player } from './Player.js';
import { PlayingPieceO, PlayingPieceX } from './PlayingPiece.js';

export class TicTacToeGame {
  constructor() {
    /** @type {Player[]} */
    this.players = [];
    /** @type {Board | null} */
    this.gameBoard = null;
    this.initializeGame();
  }

  initializeGame() {
    this.players = [];
    const playingPieceX = new PlayingPieceX();
    const playingPieceO = new PlayingPieceO();
    const player1 = new Player('Player1', playingPieceX);
    const player2 = new Player('Player2', playingPieceO);
    this.players.push(player1, player2);
    this.gameBoard = new Board(3);
  }

  isThereWinner(row, col, pieceType) {
    const n = this.gameBoard.getSize();
    let rowMatch = true;
    let colMatch = true;
    let diagonalMatch = true;
    let antidiagonalMatch = true;

    for (let i = 0; i < n; i++) {
      if (this.gameBoard.getPieceType(row, i) !== pieceType) rowMatch = false;
    }
    for (let i = 0; i < n; i++) {
      if (this.gameBoard.getPieceType(i, col) !== pieceType) colMatch = false;
    }
    for (let i = 0, j = 0; i < n; i++, j++) {
      if (this.gameBoard.getPieceType(i, j) !== pieceType) diagonalMatch = false;
    }
    for (let i = 0, j = n - 1; i < n; i++, j--) {
      if (this.gameBoard.getPieceType(i, j) !== pieceType) antidiagonalMatch = false;
    }

    return rowMatch || colMatch || diagonalMatch || antidiagonalMatch;
  }

  /**
   * @param {(prompt: string) => Promise<string>} askLine
   */
  async startGame(askLine) {
    while (true) {
      if (this.gameBoard.getFreeCells().length === 0) {
        return 'tie';
      }

      const playerTurn = this.players.shift();
      if (!playerTurn) {
        return 'tie';
      }
      this.gameBoard.printBoard();

      const s = await askLine(`Player: ${playerTurn.userId} Enter row,column: `);
      const values = s.split(',').map((x) => x.trim());
      const row = parseInt(values[0], 10);
      const col = parseInt(values[1], 10);
      const numsOk =
        values.length >= 2 && Number.isInteger(row) && Number.isInteger(col);

      const pieceAddedSuccessfully =
        numsOk && this.gameBoard.addPiece(row, col, playerTurn.playingPiece);
      if (!pieceAddedSuccessfully) {
        console.log('Incorrect position, try again');
        this.players.unshift(playerTurn);
        continue;
      }
      this.players.push(playerTurn);

      const winner = this.isThereWinner(row, col, playerTurn.playingPiece.pieceType);
      if (winner) {
        this.gameBoard.printBoard();
        return playerTurn.userId;
      }
    }
  }
}
