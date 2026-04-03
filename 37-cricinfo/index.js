import readline from 'readline';
import { CricinfoSystem } from './CricinfoSystem.js';

async function main() {
  let c = CricinfoSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Cricinfo: team name | player team name role | match title venue t1 t2 | start m bat bowl | ball m bat bowl runs wkt text | search kw | reset | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        CricinfoSystem.resetInstance();
        c = CricinfoSystem.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'team') console.log(c.addTeam(p.slice(1).join(' ')), '\n');
      else if (p[0] === 'player') console.log(c.addPlayer(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'match')
        console.log(c.scheduleMatch(p[1], p[2], p[3], p[4]), '\n');
      else if (p[0] === 'start') console.log(c.startMatch(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'ball')
        console.log(
          c.addBall(p[1], p[2], p[3], +p[4], p[5] === '1', p.slice(6).join(' ')),
          '\n'
        );
      else if (p[0] === 'search') console.log(c.searchMatches(p.slice(1).join(' ')), '\n');
      else if (p[0] === 'card') console.log(c.getScorecard(p[1]), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
