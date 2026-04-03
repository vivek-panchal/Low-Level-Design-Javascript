import readline from 'readline';
import { ChessGameService } from './ChessGameService.js';

function rowLabel(r) {
  return String(8 - r);
}

async function main() {
  let g = ChessGameService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log(
    'Chess LLD: move fromR fromC toR toC [PROMO=QUEEN] | legal r c | check | reset | q\n coords: row 0=top(rank8), col 0=a-file; white starts bottom\n'
  );
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        ChessGameService.resetInstance();
        g = ChessGameService.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'check') {
        console.log('inCheck', g.isCurrentSideInCheck(), 'turn', g.getTurn(), 'status', g.getStatus(), '\n');
      } else if (p[0] === 'legal') {
        const r = +p[1];
        const c = +p[2];
        console.log(g.legalMovesFrom(r, c), '\n');
      } else if (p[0] === 'move') {
        const [fr, fc, tr, tc] = p.slice(1, 5).map(Number);
        let promo;
        const pr = p.find((x) => x.startsWith('PROMO='));
        if (pr) promo = pr.slice(6);
        console.log(g.makeMove(fr, fc, tr, tc, promo), '\n');
      } else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
