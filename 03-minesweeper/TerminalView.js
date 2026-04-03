/** ANSI styles (no external deps). */
const S = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  cursorHome: '\x1b[H',
  clearScreen: '\x1b[2J',
  // numbers 1–8
  n1: '\x1b[94m',
  n2: '\x1b[32m',
  n3: '\x1b[91m',
  n4: '\x1b[34m',
  n5: '\x1b[31m',
  n6: '\x1b[36m',
  n7: '\x1b[35m',
  n8: '\x1b[90m',
  flag: '\x1b[33m',
  mine: '\x1b[41m\x1b[37m',
  hidden: '\x1b[90m',
  header: '\x1b[36m',
  good: '\x1b[32m',
  bad: '\x1b[31m',
};

const NUM = ['', S.n1, S.n2, S.n3, S.n4, S.n5, S.n6, S.n7, S.n8];

/**
 * @param {import('./MinesweeperGame.js').MinesweeperGame} game
 * @param {{ revealMines?: boolean }} opts
 */
export function formatBoard(game, opts = {}) {
  const board = game.getBoard();
  const rows = board.rows;
  const cols = board.cols;
  const revealMines = opts.revealMines === true || game.getStatus() !== 'PLAYING';
  const lost = game.getStatus() === 'LOST';

  const rowW = String(rows - 1).length;

  let out = '';
  out += `${S.header}${S.bold}   ${' '.repeat(rowW)}`;
  for (let c = 0; c < cols; c++) {
    out += (c % 10).toString().padStart(2);
  }
  out += `${S.reset}\n`;

  for (let r = 0; r < rows; r++) {
    out += `${S.header}${S.bold}${String(r).padStart(rowW, ' ')} |${S.reset}`;
    for (let c = 0; c < cols; c++) {
      const cell = board.cellAt(r, c);
      let ch = '·';
      let style = S.hidden;

      if (revealMines && cell.isMine) {
        if (cell.isRevealed && lost) {
          ch = '✶';
          style = S.mine;
        } else {
          ch = '*';
          style = lost ? S.dim : S.good;
        }
      } else if (cell.isFlagged && !cell.isRevealed) {
        ch = '⚑';
        style = S.flag;
      } else if (cell.isRevealed) {
        if (cell.isMine) {
          ch = '*';
          style = S.mine;
        } else if (cell.adjacentMines === 0) {
          ch = ' ';
          style = S.dim;
        } else {
          const n = cell.adjacentMines;
          ch = String(n);
          style = NUM[n] ?? S.reset;
        }
      }

      out += `${style}${ch.padStart(2, ' ')}${S.reset}`;
    }
    out += '\n';
  }
  return out;
}

export function formatStatusLine(game) {
  const board = game.getBoard();
  const d = game.getDifficulty();
  const minesLeft = d.mines - board.countFlags();
  const st = game.getStatus();
  let status = `${S.bold}Mines left: ${minesLeft}${S.reset}  |  ${d.label}`;
  if (st === 'WON') status += `  |  ${S.good}${S.bold}YOU WIN${S.reset}`;
  if (st === 'LOST') status += `  |  ${S.bad}${S.bold}GAME OVER${S.reset}`;
  return status;
}

export function printHelp() {
  console.log(`
${S.bold}Commands${S.reset} (row and column are ${S.bold}0-based${S.reset})
  ${S.good}r${S.reset} <row> <col>   Reveal cell
  ${S.flag}f${S.reset} <row> <col>   Flag / unflag
  ${S.header}n${S.reset} [easy|medium|hard]   New game (default: same difficulty)
  ${S.dim}h${S.reset}              This help
  ${S.dim}q${S.reset}              Quit
`);
}

export function clearAndHeader(title) {
  process.stdout.write(S.clearScreen + S.cursorHome);
  console.log(`${S.header}${S.bold}${title}${S.reset}\n`);
}
