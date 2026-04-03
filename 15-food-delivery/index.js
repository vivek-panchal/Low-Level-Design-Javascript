import readline from 'readline';
import { seedDemoWorld } from './seed.js';

let ctx = seedDemoWorld();

function printHelp() {
  console.log(`
Commands:
  seed              Reload demo users, restaurant, menu, delivery partners
  menu              Print dish ids and prices (after seed)
  partners          List delivery partners
  order             Place sample order (uses first two dishes on menu)
  h                 Help
  q                 Quit
`);
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Food delivery LLD. Type `seed` then `menu`, or `order` for a full flow.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const cmd = trimmed.split(/\s+/)[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') break;
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
      } else if (cmd === 'seed') {
        ctx = seedDemoWorld();
        console.log('Seeded demo world.\n');
      } else if (cmd === 'menu') {
        const { restaurant } = ctx;
        if (!restaurant.menu) {
          console.log('No menu.\n');
        } else {
          for (const d of restaurant.menu.dishes) {
            console.log(`${d.id}  ${d.name}  $${d.price}`);
          }
          console.log('');
        }
      } else if (cmd === 'partners') {
        for (const p of ctx.service.deliveryPartnerManager.getAll()) {
          console.log(`${p.id}  @ ${p.location.latitude},${p.location.longitude}  available=${p.available}`);
        }
        console.log('');
      } else if (cmd === 'order') {
        const { service, user, restaurant, dishes } = ctx;
        if (dishes.length < 2) {
          console.log('Need at least 2 dishes; run seed.\n');
        } else {
          console.log('');
          service.placeOrder(user.id, restaurant.id, [
            { dishId: dishes[0].id, quantity: 2 },
            { dishId: dishes[1].id, quantity: 1 },
          ]);
          console.log('');
        }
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
