/**
 * Terminal Minesweeper — LLD-style core + readable TUI.
 * Requirements aligned with: https://algomaster.io/learn/lld/design-minesweeper
 */
import readline from 'readline';
import { getDifficulty, listDifficulties } from './Difficulty.js';
import { MinesweeperGame } from './MinesweeperGame.js';
import { GameStats } from './GameStats.js';
import {
  clearAndHeader,
  formatBoard,
  formatStatusLine,
  printHelp,
} from './TerminalView.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

/** @param {readline.Interface} rl */
async function pickDifficulty(rl) {
  console.log('Pick difficulty:\n');
  for (const d of listDifficulties()) {
    console.log(`  ${d.id.padEnd(8)} — ${d.label}`);
  }
  let chosen = null;
  while (!chosen) {
    const line = (await ask(rl, '\nDifficulty [easy]: ')).trim().toLowerCase() || 'easy';
    chosen = getDifficulty(line);
    if (!chosen) console.log('Use: easy, medium, or hard');
  }
  return chosen;
}

/** @param {MinesweeperGame} game @param {GameStats} stats */
function redraw(game, stats) {
  clearAndHeader('⎈  MINESWEEPER');
  console.log(formatStatusLine(game));
  console.log('');
  console.log(formatBoard(game));
  console.log('');
  console.log(stats.summaryLine());
  console.log('\nCommands: r <row> <col> reveal · f <row> <col> flag · n [easy|medium|hard] new · h help · q quit\n');
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const stats = new GameStats();
  let difficulty = await pickDifficulty(rl);
  /** @type {MinesweeperGame} */
  let game = new MinesweeperGame(difficulty, stats);

  redraw(game, stats);

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;

      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit' || cmd === 'exit') {
        console.log('Bye.');
        running = false;
        continue;
      }

      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }

      if (cmd === 'n' || cmd === 'new') {
        const next = parts[1] ? getDifficulty(parts[1]) : difficulty;
        if (parts[1] && !next) {
          console.log('Unknown difficulty. Use easy, medium, or hard.');
          continue;
        }
        difficulty = next ?? difficulty;
        game = new MinesweeperGame(difficulty, stats);
        redraw(game, stats);
        continue;
      }

      if (cmd === 'r' || cmd === 'reveal') {
        if (game.getStatus() !== 'PLAYING') {
          console.log('Game over. Press n for a new game.');
          continue;
        }
        const r = parseInt(parts[1], 10);
        const c = parseInt(parts[2], 10);
        if (!Number.isInteger(r) || !Number.isInteger(c)) {
          console.log('Usage: r <row> <col>  (0-based, e.g. r 3 4)');
          continue;
        }
        const { result } = game.reveal(r, c);
        if (result === 'oob') console.log('Out of bounds.');
        else if (result === 'flagged') console.log('Unflag that cell first.');
        else if (result === 'revealed') console.log('Already revealed.');
        else if (result === 'mine') console.log('💥 Hit a mine!');
        else if (result === 'win') console.log('🎉 All safe cells cleared!');
        redraw(game, stats);
        continue;
      }

      if (cmd === 'f' || cmd === 'flag') {
        if (game.getStatus() !== 'PLAYING') {
          console.log('Game over. Press n for a new game.');
          continue;
        }
        const r = parseInt(parts[1], 10);
        const c = parseInt(parts[2], 10);
        if (!Number.isInteger(r) || !Number.isInteger(c)) {
          console.log('Usage: f <row> <col>');
          continue;
        }
        const { result } = game.toggleFlag(r, c);
        if (result === 'oob') console.log('Out of bounds.');
        else if (result === 'revealed') console.log('Cannot flag a revealed cell.');
        redraw(game, stats);
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
