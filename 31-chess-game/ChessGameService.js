import { Board } from './Board.js';
import { PieceColor } from './enums/PieceColor.js';
import { GameStatus } from './enums/GameStatus.js';
import { PieceType } from './enums/PieceType.js';
import { generateLegalMoves, applyMove, isInCheck } from './chessRules.js';

export class ChessGameService {
  static #instance;

  static getInstance() {
    if (!ChessGameService.#instance) ChessGameService.#instance = new ChessGameService();
    return ChessGameService.#instance;
  }

  static resetInstance() {
    ChessGameService.#instance = undefined;
  }

  constructor() {
    this.reset();
  }

  reset() {
    this.board = Board.startingPosition();
    /** @type {import('./enums/PieceColor.js').PieceColor[keyof typeof PieceColor]} */
    this.turn = PieceColor.WHITE;
    this.status = GameStatus.IN_PROGRESS;
  }

  getBoard() {
    return this.board;
  }

  getTurn() {
    return this.turn;
  }

  getStatus() {
    return this.status;
  }

  /**
   * @param {number} fromR
   * @param {number} fromC
   * @param {number} toR
   * @param {number} toC
   * @param {string} [promotion] PieceType for pawn promo
   */
  makeMove(fromR, fromC, toR, toC, promotion) {
    if (this.status !== GameStatus.IN_PROGRESS) throw new Error('Game is over');

    const legal = generateLegalMoves(this.board, this.turn);
    const candidates = legal.filter(
      (m) => m.fromR === fromR && m.fromC === fromC && m.toR === toR && m.toC === toC
    );
    if (!candidates.length) throw new Error('Illegal move');

    const needsPromo = candidates.some((m) => m.promotion);
    const want = promotion ?? PieceType.QUEEN;
    const pick = needsPromo
      ? candidates.find((m) => m.promotion === want) ?? candidates[0]
      : candidates[0];

    applyMove(this.board, pick);

    const next = this.turn === PieceColor.WHITE ? PieceColor.BLACK : PieceColor.WHITE;
    const oppMoves = generateLegalMoves(this.board, next);
    const oppCheck = isInCheck(this.board, next);

    if (oppMoves.length === 0) {
      if (oppCheck) {
        this.status =
          this.turn === PieceColor.WHITE ? GameStatus.WHITE_WIN_CHECKMATE : GameStatus.BLACK_WIN_CHECKMATE;
      } else {
        this.status = GameStatus.STALEMATE;
      }
    }

    this.turn = next;
    return { status: this.status, turn: this.turn };
  }

  /** Legal moves from square for current player */
  legalMovesFrom(r, c) {
    return generateLegalMoves(this.board, this.turn).filter((m) => m.fromR === r && m.fromC === c);
  }

  isCurrentSideInCheck() {
    return isInCheck(this.board, this.turn);
  }
}
