import { ChessGameService } from './ChessGameService.js';
import { GameStatus } from './enums/GameStatus.js';

ChessGameService.resetInstance();
const g = ChessGameService.getInstance();

// Scholar's mate pattern (simplified coordinates on our board)
g.makeMove(6, 4, 4, 4); // e2-e4
g.makeMove(1, 4, 3, 4); // e7-e5
g.makeMove(7, 3, 3, 7); // Qd1-h5
g.makeMove(0, 1, 2, 2); // Nb8-c6
g.makeMove(7, 5, 4, 2); // Bf1-c4
g.makeMove(0, 6, 2, 5); // Ng8-f6
g.makeMove(3, 7, 1, 5); // Qh5xf7#
console.log('status', g.getStatus());
console.log('expect checkmate white wins', g.getStatus() === GameStatus.WHITE_WIN_CHECKMATE);

ChessGameService.resetInstance();
const g2 = ChessGameService.getInstance();
console.log('fresh turn', g2.getTurn());
