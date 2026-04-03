import readline from 'readline';
import { RestaurantService } from './RestaurantService.js';
import { PaymentMethod } from './enums/PaymentMethod.js';
async function main() {
  let r = RestaurantService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Restaurant LLD: menu, order, status, pay, res, report, reset, q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        RestaurantService.resetInstance();
        r = RestaurantService.getInstance();
        console.log('reset\n');
      } else if (p[0] === 'menu') console.log(r.getMenu(), '\n');
      else if (p[0] === 'add') {
        const rest = p.slice(1).join(' ');
        const [n, d, price] = rest.split('|').map((s) => s.trim());
        console.log(r.addMenuItem(n, d, Number(price)), '\n');
      } else if (p[0] === 'order') {
        const items = [];
        for (let i = 1; i < p.length; i += 2) items.push({ menuItemId: p[i], qty: Number(p[i + 1]) });
        console.log(r.placeOrder(items), '\n');
      } else if (p[0] === 'status') console.log(r.updateOrderStatus(p[1], p[2]), '\n');
      else if (p[0] === 'pay')
        console.log(r.processPayment(p[1], PaymentMethod.CREDIT_CARD, { last4: p[2] }), '\n');
      else if (p[0] === 'report') console.log(r.salesReport(), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
