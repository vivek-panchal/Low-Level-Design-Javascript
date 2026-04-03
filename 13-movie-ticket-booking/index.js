import readline from 'readline';
import { MovieBookingService } from './MovieBookingService.js';
import { createCreditCardPaymentStrategy } from './strategy/payment/creditCardPaymentStrategy.js';
import { seedDemoWorld } from './seed.js';

function printHelp() {
  console.log(`
Commands:
  seed              Load demo catalog (cities, cinema, Matrix + Avengers shows)
  users             List users
  adduser <name> <email>
  shows             List show ids, movie titles, start time
  seats <showId>    List seat ids and status for a show
  search MovieTitle|City   Find shows (pipe-separated, e.g. search Avengers: Endgame|New York)
  book <userId> <showId> <seatId1> <seatId2> ...   Book with card (demo: always succeeds)
  shutdown          Stop seat-lock timers (like demo end)
  reset             Reset singleton and clear state
  h                 Help
  q                 Quit
`);
}

/**
 * @param {import('./MovieBookingService.js').MovieBookingService} service
 * @param {string} showId
 */
function showById(service, showId) {
  return service.getShow(showId) ?? null;
}

/**
 * @param {import('./entities/Show.js').Show} show
 * @param {string[]} seatIds
 */
function resolveSeats(show, seatIds) {
  const byId = new Map(show.screen.seats.map((s) => [s.id, s]));
  const out = [];
  for (const id of seatIds) {
    const s = byId.get(id);
    if (!s) {
      console.log(`Unknown seat: ${id}`);
      return null;
    }
    out.push(s);
  }
  return out;
}

async function main() {
  MovieBookingService.resetInstance();
  let service = MovieBookingService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Movie ticket booking (LLD). Type `seed` then `h` for help.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const p = trimmed.split(/\s+/).filter(Boolean);
      const cmd = p[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') {
        break;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
      } else if (cmd === 'reset') {
        MovieBookingService.resetInstance();
        service = MovieBookingService.getInstance();
        console.log('Service reset.\n');
      } else if (cmd === 'seed') {
        seedDemoWorld(service);
        console.log('Seeded demo catalog (see `shows`).\n');
      } else if (cmd === 'users') {
        for (const u of service.users.values()) {
          console.log(`${u.id}  ${u.name}  ${u.email}`);
        }
        console.log('');
      } else if (cmd === 'adduser') {
        if (p.length < 3) {
          console.log('Usage: adduser <name> <email>');
        } else {
          const name = p[1];
          const email = p.slice(2).join(' ');
          const u = service.createUser(name, email);
          console.log(`Created user ${u.name} id=${u.id}\n`);
        }
      } else if (cmd === 'shows') {
        for (const s of service.shows.values()) {
          console.log(`${s.id}  ${s.movie.title}  ${s.startTime.toISOString()}`);
        }
        console.log('');
      } else if (cmd === 'seats') {
        if (p.length !== 2) {
          console.log('Usage: seats <showId>');
        } else {
          const show = showById(service, p[1]);
          if (!show) {
            console.log('Show not found.\n');
          } else {
            for (const seat of show.screen.seats) {
              console.log(`${seat.id}  ${seat.status}  ${seat.type.name}`);
            }
            console.log('');
          }
        }
      } else if (cmd === 'search') {
        const rest = trimmed.slice(trimmed.indexOf(' ') + 1).trim();
        const pipe = rest.indexOf('|');
        if (pipe < 0) {
          console.log('Usage: search MovieTitle|CityName');
        } else {
          const movieTitle = rest.slice(0, pipe).trim();
          const cityName = rest.slice(pipe + 1).trim();
          const found = service.findShows(movieTitle, cityName);
          if (found.length === 0) console.log('No shows found.\n');
          else {
            found.forEach((s) =>
              console.log(`${s.id}  ${s.movie.title}  ${s.startTime.toISOString()}`)
            );
            console.log('');
          }
        }
      } else if (cmd === 'book') {
        if (p.length < 4) {
          console.log('Usage: book <userId> <showId> <seatId1> <seatId2> ...');
        } else {
          const userId = p[1];
          const showId = p[2];
          const seatIds = p.slice(3);
          const user = service.users.get(userId);
          const show = showById(service, showId);
          if (!user || !show) {
            console.log('User or show not found.\n');
          } else {
            const seats = resolveSeats(show, seatIds);
            if (seats) {
              const pay = createCreditCardPaymentStrategy('0000', '000', { failureRate: 0 });
              const booking = service.bookTickets(user.id, show.id, seats, pay);
              if (booking) {
                console.log(
                  `Booked! id=${booking.id} total=$${booking.totalAmount.toFixed(2)} status=${booking.payment.status}\n`
                );
              } else {
                console.log('Booking failed.\n');
              }
            }
          }
        }
      } else if (cmd === 'shutdown') {
        service.shutdown();
        console.log('');
      } else {
        console.log('Unknown command. Type h for help.\n');
      }

      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();
