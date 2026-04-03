import readline from 'readline';
import { HotelManagementSystem } from './HotelManagementSystem.js';

async function main() {
  let h = HotelManagementSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Hotel LLD. Commands: guest, room, book, pay, in, out, cancel, report, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        HotelManagementSystem.resetInstance();
        h = HotelManagementSystem.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'guest') console.log(h.addGuest(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'room') console.log(h.addRoom(p[1], Number(p[2])), '\n');
      else if (p[0] === 'book') console.log(h.bookRoom(p[1], p[2], p[3], p[4]), '\n');
      else if (p[0] === 'pay') console.log(h.processPayment(p[1], p[2], { last4: p[3] }), '\n');
      else if (p[0] === 'in') console.log(h.checkIn(p[1]), '\n');
      else if (p[0] === 'out') console.log(h.checkOut(p[1]), '\n');
      else if (p[0] === 'cancel') console.log(h.cancelReservation(p[1]), '\n');
      else if (p[0] === 'report') console.log(h.reportOccupancy(), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
