import readline from 'readline';
import { CarRentalService } from './CarRentalService.js';

function help() {
  console.log(`
Commands:
  seed
  addcar <make> <model> <year> <plate> <SEDAN|SUV|COMPACT|LUXURY|VAN> <pricePerDay>
  regcust <name> <email> <phone> <dl>
  search <start YYYY-MM-DD> <end YYYY-MM-DD> [type] [minP] [maxP]
  reserve <custId> <carId> <start> <end> <cc|paypal> [meta]
        meta cc: last4=4242   meta paypal: email=x@y.com
  modify <resId> <newStart> <newEnd> <cc|paypal> [same meta as reserve]
  cancel <resId> <cc|paypal>
  myres <custId>
  reset
  h | q
`);
}

function parseMeta(parts, startIdx) {
  const meta = {};
  for (let i = startIdx; i < parts.length; i++) {
    const [k, v] = parts[i].split('=');
    if (k === 'last4') meta.last4 = v;
    if (k === 'email') meta.paypalEmail = v;
  }
  return meta;
}

function seed(rs) {
  rs.addCar('Toyota', 'Camry', 2023, 'A1', 'SEDAN', 40);
  rs.addCar('Ford', 'Escape', 2021, 'B2', 'SUV', 55);
  rs.registerCustomer('Demo', 'demo@mail.com', '555', 'DL1');
  console.log('Seeded 2 cars + 1 customer.\n');
}

async function main() {
  let rs = CarRentalService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Car rental LLD. Type h for help.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      try {
        if (cmd === 'q' || cmd === 'quit') break;
        if (cmd === 'h' || cmd === 'help') help();
        else if (cmd === 'reset') {
          CarRentalService.resetInstance();
          rs = CarRentalService.getInstance();
          console.log('Reset.\n');
        } else if (cmd === 'seed') seed(rs);
        else if (cmd === 'addcar') {
          const [, make, model, y, plate, type, price] = parts;
          const car = rs.addCar(make, model, Number(y), plate, type, Number(price));
          console.log(car.id, '\n');
        } else if (cmd === 'regcust') {
          const [, name, email, phone, dl] = parts;
          const c = rs.registerCustomer(name, email, phone, dl);
          console.log(c.id, '\n');
        } else if (cmd === 'search') {
          const start = parts[1];
          const end = parts[2];
          const q = { start, end };
          if (parts[3]) q.type = parts[3];
          if (parts[4]) q.minPrice = Number(parts[4]);
          if (parts[5]) q.maxPrice = Number(parts[5]);
          console.log(rs.searchAvailableCars(q), '\n');
        } else if (cmd === 'reserve') {
          const proc = parts[5];
          const meta = parseMeta(parts, 6);
          const res = rs.createReservation(parts[1], parts[2], parts[3], parts[4], proc, meta);
          console.log(res, '\n');
        } else if (cmd === 'modify') {
          const proc = parts[4];
          const meta = parseMeta(parts, 5);
          console.log(rs.modifyReservation(parts[1], parts[2], parts[3], proc, meta), '\n');
        } else if (cmd === 'cancel') {
          console.log(rs.cancelReservation(parts[1], parts[2]), '\n');
        } else if (cmd === 'myres') {
          console.log(rs.listCustomerReservations(parts[1]), '\n');
        } else {
          console.log('Unknown.\n');
        }
      } catch (e) {
        console.log(e.message, '\n');
      }
      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();
