/**
 * Entry: `node index.js`
 * LeetCode-style LLD: https://leetcode.com/discuss/post/5603649/tictactoe-full-working-code-lld-by-anony-31ek/
 */
import readline from 'readline';
import { TicTacToeGame } from './TicTacToeGame.js';

function askFactory(rl) {
  return (prompt) =>
    new Promise((resolve) => {
      rl.question(prompt, resolve);
    });
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const askLine = askFactory(rl);
  try {
    const game = new TicTacToeGame();
    const result = await game.startGame(askLine);
    console.log('Game winner is : ' + result);
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
