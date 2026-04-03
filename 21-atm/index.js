import readline from 'readline';
import { AtmService } from './AtmService.js';
import { OperationType } from './enums/OperationType.js';

function help() {
  console.log(`
Commands:
  seed          (load demo accounts/cards)
  insert <cardNumber>
  pin <pin>
  balance
  withdraw <dollars int>
  deposit <dollars int>
  eject
  cassette      (debug note counts)
  reset
  h | q
`);
}

async function main() {
  let atm = AtmService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('ATM LLD. Type h for help.\n');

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
          AtmService.resetInstance();
          atm = AtmService.getInstance();
          console.log('ATM reset.\n');
        } else if (cmd === 'seed') {
          atm.seedDemoData();
          console.log('Demo data loaded.\n');
        } else if (cmd === 'insert') {
          const num = parts.slice(1).join(' ');
          console.log(JSON.stringify(atm.insertCard(num)), '\n');
        } else if (cmd === 'pin') {
          console.log(JSON.stringify(atm.enterPin(parts[1] ?? '')), '\n');
        } else if (cmd === 'balance') {
          console.log(JSON.stringify(atm.selectOperation(OperationType.CHECK_BALANCE)), '\n');
        } else if (cmd === 'withdraw') {
          const n = Number(parts[1]);
          console.log(JSON.stringify(atm.selectOperation(OperationType.WITHDRAW_CASH, n)), '\n');
        } else if (cmd === 'deposit') {
          const n = Number(parts[1]);
          console.log(JSON.stringify(atm.selectOperation(OperationType.DEPOSIT_CASH, n)), '\n');
        } else if (cmd === 'eject') {
          console.log(JSON.stringify(atm.ejectCard()), '\n');
        } else if (cmd === 'cassette') {
          console.log(JSON.stringify(atm.getCassetteSnapshot(), null, 2), '\n');
        } else {
          console.log('Unknown. Type h.\n');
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
