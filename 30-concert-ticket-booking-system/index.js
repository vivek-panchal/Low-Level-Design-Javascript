import readline from 'readline';
import { ConcertTicketBookingSystem } from './ConcertTicketBookingSystem.js';

async function main() {
  let s = ConcertTicketBookingSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Concert LLD: user, concert, search, book, wait, cancel, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        ConcertTicketBookingSystem.resetInstance();
        s = ConcertTicketBookingSystem.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'user') console.log(s.registerUser(p[1], p[2]), '\n');
      else if (p[0] === 'concert') {
        const rest = p.slice(1).join(' ');
        const [art, ven, dt] = rest.split('|').map((x) => x.trim());
        console.log(s.addConcert(art, ven, dt), '\n');
      } else if (p[0] === 'search') console.log(s.searchConcerts({ artist: p[1] }), '\n');
      else if (p[0] === 'book') {
        const c = s.searchConcerts({})[0];
        if (!c) throw new Error('no concert');
        const sid = c.availableSeats()[0]?.id;
        console.log(s.bookTickets(p[1], c.id, [sid], { success: true }), '\n');
      } else if (p[0] === 'wait') console.log(s.joinWaitlist(p[1], p[2]), '\n');
      else if (p[0] === 'cancel') console.log(s.cancelBooking(p[1]), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
