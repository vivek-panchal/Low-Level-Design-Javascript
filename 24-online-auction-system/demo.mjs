import { AuctionSystem } from './AuctionSystem.js';

AuctionSystem.resetInstance();
const sys = AuctionSystem.getInstance();
const alice = sys.registerUser('alice', 'a@x.com');
const bob = sys.registerUser('bob', 'b@x.com');
const carol = sys.registerUser('carol', 'c@x.com');

const auc = sys.createAuction(alice.id, {
  itemName: 'Vintage Camera',
  description: 'Film camera',
  startingPrice: 100,
  durationMs: 500
});

sys.placeBid(auc.id, bob.id, 105);
sys.placeBid(auc.id, carol.id, 150);
console.log('Search:', sys.searchAuctions({ keyword: 'camera' }).map((a) => a.id));

await new Promise((r) => setTimeout(r, 600));
console.log('Finalize:', sys.finalizeAuction(auc.id));
console.log('Carol notifs:', sys.getUserNotifications(carol.id).slice(0, 2));
