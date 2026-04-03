import readline from 'readline';
import { StockBrokerService } from './StockBrokerService.js';

async function main() {
  let b = StockBrokerService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Broker: acc user | dep acc amt | stk sym name price | quote sym | buy acc sym qty limit | sell ... | reset | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        StockBrokerService.resetInstance();
        b = StockBrokerService.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'acc') console.log(b.createAccount(p[1]), '\n');
      else if (p[0] === 'dep') console.log(b.deposit(p[1], +p[2]), '\n');
      else if (p[0] === 'stk') console.log(b.addStock(p[1], p[2], +p[3]), '\n');
      else if (p[0] === 'quote') console.log(b.getQuote(p[1]), '\n');
      else if (p[0] === 'buy') console.log(b.placeBuyOrder(p[1], p[2], +p[3], +p[4]), '\n');
      else if (p[0] === 'sell') console.log(b.placeSellOrder(p[1], p[2], +p[3], +p[4]), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
