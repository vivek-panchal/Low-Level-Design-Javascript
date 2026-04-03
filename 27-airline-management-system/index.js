import readline from 'readline';
import { AirlineManagementSystem } from './AirlineManagementSystem.js';
import { Aircraft } from './entities/Aircraft.js';

async function main() {
  let sys = AirlineManagementSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Airline LLD: pass, flight, search, book, cancel, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        AirlineManagementSystem.resetInstance();
        sys = AirlineManagementSystem.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'pass') console.log(sys.registerPassenger(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'flight') {
        const ac = new Aircraft(p[1], p[2], Number(p[3]));
        console.log(sys.addFlight(p[4], p[5], p[6], p[7], ac), '\n');
      } else if (p[0] === 'search') console.log(sys.searchFlights(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'book')
        console.log(sys.bookSeat(p[1], p[2], p[3], { ok: true, ref: 'x' }), '\n');
      else if (p[0] === 'cancel') console.log(sys.cancelBooking(p[1], { full: true }), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
