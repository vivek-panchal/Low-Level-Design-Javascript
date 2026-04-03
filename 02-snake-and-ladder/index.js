/**
 * Interactive setup (terminal), then automatic dice + full move logs + winner.
 * Core rules: `Game.js` (AlgoMaster-style).
 */
import readline from 'readline';
import { Game } from './Game.js';
import { Ladder, Snake } from './BoardEntity.js';

const DEFAULT_BOARD = 100;

/** @param {readline.Interface} rl */
function ask(rl, prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

/**
 * @param {readline.Interface} rl
 * @param {string} prompt
 * @param {{ min?: number, max?: number }} [opts]
 */
async function readInt(rl, prompt, opts = {}) {
  const { min, max } = opts;
  const range =
    min != null && max != null
      ? ` (${min}–${max})`
      : min != null
        ? ` (>= ${min})`
        : max != null
          ? ` (<=${max})`
          : '';
  let inputOk = false;
  let n = 0;
  while (!inputOk) {
    const line = String((await ask(rl, `${prompt}${range}: `)) ?? '').trim();
    n = parseInt(line, 10);
    if (!Number.isInteger(n)) {
      console.log('Please enter a whole number.');
      continue;
    }
    if (min != null && n < min) {
      console.log(`Must be at least ${min}.`);
      continue;
    }
    if (max != null && n > max) {
      console.log(`Must be at most ${max}.`);
      continue;
    }
    inputOk = true;
  }
  return n;
}

/**
 * @param {readline.Interface} rl
 * @param {string} prompt
 * @param {string} [defaultName]
 */
async function readName(rl, prompt, defaultName) {
  const line = (await ask(rl, `${prompt}${defaultName ? ` [${defaultName}]` : ''}: `)).trim();
  return line || defaultName || 'Player';
}

function validateSnake(start, end, boardSize) {
  if (start <= end) return 'Snake head must be greater than tail (you slide down).';
  if (start < 2 || start >= boardSize) return `Snake head must be between 2 and ${boardSize - 1}.`;
  if (end < 1 || end >= start) return 'Snake tail must be >= 1 and strictly less than head.';
  return null;
}

function validateLadder(start, end, boardSize) {
  if (start >= end) return 'Ladder bottom must be less than top (you climb up).';
  if (start < 1 || start >= boardSize) return `Ladder bottom must be between 1 and ${boardSize - 1}.`;
  if (end <= start || end > boardSize) return `Ladder top must be from ${start + 1} to ${boardSize}.`;
  return null;
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('=== Snake & Ladder — setup ===\n');
  console.log(`Board is 1..${DEFAULT_BOARD} (standard). Win by landing exactly on ${DEFAULT_BOARD}.\n`);

  /** @type {Set<number>} */
  const usedJumpStarts = new Set();

  try {
    const numSnakes = await readInt(rl, 'How many snakes', { min: 0, max: 80 });
    /** @type {Snake[]} */
    const snakes = [];
    for (let i = 0; i < numSnakes; i++) {
      let placed = false;
      while (!placed) {
        console.log(`\n— Snake ${i + 1}/${numSnakes} —`);
        const head = await readInt(rl, '  Head cell (start)', { min: 2, max: DEFAULT_BOARD - 1 });
        const tail = await readInt(rl, '  Tail cell (end)', { min: 1, max: DEFAULT_BOARD - 1 });
        const msg = validateSnake(head, tail, DEFAULT_BOARD);
        if (msg) {
          console.log(`  ${msg}`);
          continue;
        }
        if (usedJumpStarts.has(head)) {
          console.log('  That cell already has a snake or ladder start. Pick another head.');
          continue;
        }
        usedJumpStarts.add(head);
        try {
          snakes.push(new Snake(head, tail));
          placed = true;
        } catch (e) {
          usedJumpStarts.delete(head);
          console.log(`  ${e.message}`);
        }
      }
    }

    const numLadders = await readInt(rl, '\nHow many ladders', { min: 0, max: 80 });
    /** @type {Ladder[]} */
    const ladders = [];
    for (let i = 0; i < numLadders; i++) {
      let placed = false;
      while (!placed) {
        console.log(`\n— Ladder ${i + 1}/${numLadders} —`);
        const bottom = await readInt(rl, '  Bottom cell (start)', { min: 1, max: DEFAULT_BOARD - 1 });
        const top = await readInt(rl, '  Top cell (end)', { min: 2, max: DEFAULT_BOARD });
        const msg = validateLadder(bottom, top, DEFAULT_BOARD);
        if (msg) {
          console.log(`  ${msg}`);
          continue;
        }
        if (usedJumpStarts.has(bottom)) {
          console.log('  That cell already has a snake or ladder start. Pick another bottom.');
          continue;
        }
        usedJumpStarts.add(bottom);
        try {
          ladders.push(new Ladder(bottom, top));
          placed = true;
        } catch (e) {
          usedJumpStarts.delete(bottom);
          console.log(`  ${e.message}`);
        }
      }
    }

    const numPlayers = await readInt(rl, '\nHow many players', { min: 2, max: 12 });
    /** @type {string[]} */
    const playerNames = [];
    for (let i = 0; i < numPlayers; i++) {
      const name = await readName(rl, `Player ${i + 1} name`, `Player${i + 1}`);
      playerNames.push(name);
    }

    console.log('\n=== Starting game (automatic dice) ===\n');
    if (snakes.length) {
      console.log('Snakes:', snakes.map((s) => `${s.start}→${s.end}`).join(', '));
    } else {
      console.log('Snakes: (none)');
    }
    if (ladders.length) {
      console.log('Ladders:', ladders.map((l) => `${l.start}→${l.end}`).join(', '));
    } else {
      console.log('Ladders: (none)');
    }
    console.log('Players (order):', playerNames.join(' → '));
    console.log('');

    const game = new Game({
      boardSize: DEFAULT_BOARD,
      entities: [...snakes, ...ladders],
      playerNames,
    });

    game.play();
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
