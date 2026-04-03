/**
 * Terminal UI for the vending machine (state machine + inventory).
 */
import readline from 'readline';
import { VendingMachine } from './VendingMachine.js';
import { parseCoin } from './Coin.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function seed(vm) {
  vm.addItem('A1', 'Cola', 125, 3);
  vm.addItem('B2', 'Chips', 75, 5);
  vm.addItem('C3', 'Water', 100, 2);
}

function printHelp() {
  console.log(`
Commands (amounts in cents; coins: penny nickel dime quarter):
  list                 Show catalog + stock + state
  select <code>        Choose product (e.g. A1)
  coin <name>          Insert coin: penny|nickel|dime|quarter (aliases p n d q)
  insert <cents>       Insert arbitrary cents (e.g. insert 25)
  dispense             Buy (after enough money)
  refund               Cancel selection / return inserted coins
  restock <code> <n>   Add n units to stock
  collect              Operator: empty cash box tally
  reset                New machine singleton + reseed
  h                    Help
  q                    Quit
`);
}

function formatList(vm) {
  const inv = vm.getInventory();
  console.log(`State: ${vm.getStateLabel()} | balance: ${vm.getBalance()}¢ | cash box: ${vm.getCashBoxCents()}¢\n`);
  for (const [code, item] of inv.entries()) {
    const stock = inv.getStock(code);
    console.log(`  ${code}  ${item.getName().padEnd(12)}  ${item.getPrice()}¢  stock: ${stock}`);
  }
  console.log('');
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  VendingMachine.resetInstance();
  seed(VendingMachine.getInstance());
  console.log('Vending machine CLI. Type h for help.\n');
  formatList(VendingMachine.getInstance());

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') {
        console.log('Bye.');
        running = false;
        continue;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }

      const vm = VendingMachine.getInstance();

      if (cmd === 'list' || cmd === 'ls') {
        formatList(vm);
        continue;
      }
      if (cmd === 'reset') {
        VendingMachine.resetInstance();
        seed(VendingMachine.getInstance());
        console.log('Machine reset and seeded.\n');
        formatList(VendingMachine.getInstance());
        continue;
      }

      if (cmd === 'select') {
        const code = (parts[1] ?? '').toUpperCase();
        if (!code) {
          console.log('Usage: select <code>');
          continue;
        }
        vm.selectItem(code);
        continue;
      }

      if (cmd === 'coin' || cmd === 'c') {
        const name = (parts[1] ?? '').toLowerCase();
        const map = { p: 'PENNY', n: 'NICKEL', d: 'DIME', q: 'QUARTER' };
        const key = map[name] ?? name.toUpperCase();
        const v = parseCoin(key);
        if (v == null) {
          console.log('Use: penny|nickel|dime|quarter or p|n|d|q');
          continue;
        }
        vm.insertCoin(v);
        continue;
      }

      if (cmd === 'insert' || cmd === 'i') {
        const cents = parseInt(parts[1], 10);
        if (!Number.isInteger(cents) || cents <= 0) {
          console.log('Usage: insert <cents>');
          continue;
        }
        vm.insertCoin(cents);
        continue;
      }

      if (cmd === 'dispense' || cmd === 'buy') {
        vm.dispense();
        continue;
      }

      if (cmd === 'refund') {
        vm.refund();
        continue;
      }

      if (cmd === 'restock') {
        const code = (parts[1] ?? '').toUpperCase();
        const n = parseInt(parts[2], 10);
        if (!code || !Number.isInteger(n) || n <= 0) {
          console.log('Usage: restock <code> <count>');
          continue;
        }
        try {
          vm.restock(code, n);
          console.log(`Restocked ${code} +${n}`);
        } catch (e) {
          console.log(String(/** @type {Error} */ (e).message));
        }
        continue;
      }

      if (cmd === 'collect') {
        vm.collectCash();
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
