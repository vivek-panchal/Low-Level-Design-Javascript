import { User } from './entities/User.js';
import { Bid } from './entities/Bid.js';
import { AuctionListing } from './entities/AuctionListing.js';
import { AuctionStatus } from './enums/AuctionStatus.js';

export class AuctionSystem {
  static #instance;

  static getInstance() {
    if (!AuctionSystem.#instance) AuctionSystem.#instance = new AuctionSystem();
    return AuctionSystem.#instance;
  }

  static resetInstance() {
    AuctionSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, User>} */
    this.users = new Map();
    /** @type {Map<string, AuctionListing>} */
    this.auctions = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerUser(username, email) {
    if (!username || !email) throw new Error('username and email required');
    for (const u of this.users.values()) {
      if (u.email === email) throw new Error('Email taken');
    }
    const u = new User(this.id('u'), username, email);
    this.users.set(u.id, u);
    return u;
  }

  createAuction(sellerId, { itemName, description, startingPrice, durationMs }) {
    const seller = this.#user(sellerId);
    if (startingPrice == null || startingPrice < 0) throw new Error('Invalid starting price');
    const endsAt = Date.now() + (durationMs ?? 86_400_000);
    const a = new AuctionListing(this.id('auc'), seller.id, itemName, description, startingPrice, endsAt);
    this.auctions.set(a.id, a);
    return a;
  }

  searchAuctions({ keyword, minPrice, maxPrice, activeOnly = true } = {}) {
    const now = Date.now();
    return [...this.auctions.values()].filter((a) => {
      if (activeOnly && !a.isActive(now)) return false;
      if (keyword) {
        const k = keyword.toLowerCase();
        if (!a.itemName.toLowerCase().includes(k) && !a.description.toLowerCase().includes(k)) return false;
      }
      const high = a.currentHighestBid?.amount ?? a.startingPrice;
      if (minPrice != null && high < minPrice) return false;
      if (maxPrice != null && a.startingPrice > maxPrice) return false;
      return true;
    });
  }

  placeBid(auctionId, bidderId, amount) {
    const a = this.auctions.get(auctionId);
    if (!a) throw new Error('Auction not found');
    const now = Date.now();
    if (!a.isActive(now)) {
      this.#maybeClose(a, now);
      throw new Error('Auction not active');
    }
    this.#user(bidderId);
    if (a.sellerId === bidderId) throw new Error('Seller cannot bid on own listing');
    const minBid = (a.currentHighestBid?.amount ?? a.startingPrice) + 0.01;
    if (amount < minBid) throw new Error(`Bid must be at least ${minBid.toFixed(2)}`);

    const bid = new Bid(this.id('bid'), bidderId, amount);
    a.bids.push(bid);
    const prev = a.currentHighestBid?.bidderId;
    a.currentHighestBid = bid;

    if (prev && prev !== bidderId) {
      this.users.get(prev)?.addNotification(`Outbid on "${a.itemName}" — new high bid ${amount}`);
    }
    this.users.get(bidderId)?.addNotification(`Your bid of ${amount} is leading on "${a.itemName}"`);
    this.users.get(a.sellerId)?.addNotification(`New bid ${amount} on "${a.itemName}"`);

    return bid;
  }

  finalizeAuction(auctionId) {
    const a = this.auctions.get(auctionId);
    if (!a) throw new Error('Auction not found');
    const now = Date.now();
    if (a.isActive(now)) throw new Error('Auction still open');
    this.#maybeClose(a, now);
    if (a.status !== AuctionStatus.CLOSED) throw new Error('Auction not closed');
    if (a.winnerUserId) {
      this.users.get(a.winnerUserId)?.addNotification(`You won "${a.itemName}"!`);
    }
    return { auctionId: a.id, winnerUserId: a.winnerUserId, winningBid: a.currentHighestBid?.amount ?? null };
  }

  getUserNotifications(userId) {
    return [...(this.#user(userId).notifications)];
  }

  #user(id) {
    const u = this.users.get(id);
    if (!u) throw new Error('User not found');
    return u;
  }

  #maybeClose(a, now) {
    if (a.endsAtMs <= now && a.status === AuctionStatus.ACTIVE) {
      a.close(now);
    }
  }
}
