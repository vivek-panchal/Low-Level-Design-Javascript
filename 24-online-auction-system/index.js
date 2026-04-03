import readline from 'readline';
import { AuctionSystem } from './AuctionSystem.js';

function help() {
  console.log(`
reg <username> <email>
auction <sellerId> <item> | <desc> | <startPrice> [durationMs]
search [keyword]
bid <auctionId> <userId> <amount>
finalize <auctionId>
notif <userId>
reset
h | q
`);
}

async function main() {
  let sys = AuctionSystem.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Auction LLD. h = help\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    const cmd = p[0]?.toLowerCase();
    try {
      if (cmd === 'q') break;
      if (cmd === 'h') help();
      else if (cmd === 'reset') {
        AuctionSystem.resetInstance();
        sys = AuctionSystem.getInstance();
        console.log('reset\n');
      } else if (cmd === 'reg') {
        console.log(sys.registerUser(p[1], p[2]), '\n');
      } else if (cmd === 'auction') {
        const rest = p.slice(2).join(' ');
        const [item, desc, price, dur] = rest.split('|').map((s) => s.trim());
        console.log(
          sys.createAuction(p[1], {
            itemName: item,
            description: desc,
            startingPrice: Number(price),
            durationMs: dur ? Number(dur) : undefined
          }),
          '\n'
        );
      } else if (cmd === 'search') {
        console.log(sys.searchAuctions({ keyword: p.slice(1).join(' ') }), '\n');
      } else if (cmd === 'bid') {
        console.log(sys.placeBid(p[1], p[2], Number(p[3])), '\n');
      } else if (cmd === 'finalize') {
        console.log(sys.finalizeAuction(p[1]), '\n');
      } else if (cmd === 'notif') {
        console.log(sys.getUserNotifications(p[1]), '\n');
      } else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}

main();
