import readline from 'readline';
import { DigitalWalletService } from './DigitalWalletService.js';
import { Currency } from './enums/Currency.js';

async function main() {
  let w = DigitalWalletService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Wallet LLD: user, acc, deposit, xfer, stmt, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        DigitalWalletService.resetInstance();
        w = DigitalWalletService.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'user') console.log(w.createUser(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'acc') console.log(w.createAccount(p[1], p[2]), '\n');
      else if (p[0] === 'deposit') console.log(w.deposit(p[1], p[2], Number(p[3])), '\n');
      else if (p[0] === 'xfer')
        console.log(w.transferBetweenUsers(p[1], p[2], p[3], Number(p[4])), '\n');
      else if (p[0] === 'stmt') console.log(w.getStatement(p[1], p[2]), '\n');
      else if (p[0] === 'currencies') console.log(Object.values(Currency).join(', '), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
