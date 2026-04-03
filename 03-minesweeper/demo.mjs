import { MinesweeperGame } from './MinesweeperGame.js';
import { Difficulty } from './Difficulty.js';
import { GameStats } from './GameStats.js';

const stats = new GameStats();
const game = new MinesweeperGame(Difficulty.EASY, stats);

console.log('=== Minesweeper Demo (9x9, 10 mines) ===\n');

const r1 = game.reveal(0, 0);
console.log(`reveal(0,0): ${r1.result}`);
if (!['ok', 'win'].includes(r1.result)) {
  console.error(`Unexpected first reveal result: ${r1.result}`);
  process.exit(1);
}

const f1 = game.toggleFlag(8, 8);
console.log(`toggleFlag(8,8): ${f1.result}`);

const f2 = game.toggleFlag(8, 8);
console.log(`toggleFlag(8,8) again (unflag): ${f2.result}`);

const oob = game.reveal(-1, 0);
console.log(`reveal(-1,0) [out of bounds]: ${oob.result}`);
if (oob.result !== 'oob') {
  console.error('Expected oob for out-of-bounds reveal');
  process.exit(1);
}

const r2 = game.reveal(0, 0);
console.log(`reveal(0,0) again [already revealed]: ${r2.result}`);
if (r2.result !== 'revealed') {
  console.error('Expected "revealed" for duplicate reveal');
  process.exit(1);
}

console.log(`\nGame status: ${game.getStatus()}`);
console.log(stats.summaryLine());
console.log('\nDemo passed.');
