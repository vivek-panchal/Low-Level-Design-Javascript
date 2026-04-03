import readline from 'readline';
import { OnlineShoppingService } from './OnlineShoppingService.js';

async function main() {
  let s = OnlineShoppingService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Shop: user name email pass | prod name desc price qty cat | cart user prod qty | buy user last4 | orders user | reset | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        OnlineShoppingService.resetInstance();
        s = OnlineShoppingService.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'user') console.log(s.registerUser(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'prod')
        console.log(s.addProduct(p[1], p[2], +p[3], +p[4], p[5]), '\n');
      else if (p[0] === 'cart') console.log(s.addToCart(p[1], p[2], +p[3]), '\n');
      else if (p[0] === 'buy') console.log(s.checkout(p[1], { last4: p[2] }), '\n');
      else if (p[0] === 'orders') console.log(s.getUserOrders(p[1]), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
