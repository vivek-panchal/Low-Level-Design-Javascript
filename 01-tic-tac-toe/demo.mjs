import { TicTacToeGame } from './TicTacToeGame.js';

const moves = [
  '0,0', '1,0',
  '0,1', '1,1',
  '0,2',
];

let idx = 0;
const askLine = (_prompt) => Promise.resolve(moves[idx++]);

const game = new TicTacToeGame();
const winner = await game.startGame(askLine);
console.log(`\nResult: ${winner}`);
if (winner !== 'Player1') {
  console.error('Expected Player1 to win');
  process.exit(1);
}
console.log('Demo passed.');
