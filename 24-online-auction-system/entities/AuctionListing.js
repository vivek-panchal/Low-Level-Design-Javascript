import { AuctionStatus } from '../enums/AuctionStatus.js';

export class AuctionListing {
  constructor(id, sellerId, itemName, description, startingPrice, endsAtMs) {
    this.id = id;
    this.sellerId = sellerId;
    this.itemName = itemName;
    this.description = description;
    this.startingPrice = startingPrice;
    this.endsAtMs = endsAtMs;
    this.status = AuctionStatus.ACTIVE;
    /** @type {import('./Bid.js').Bid[]} */
    this.bids = [];
    this.currentHighestBid = null;
    this.winnerUserId = null;
  }

  isActive(now = Date.now()) {
    return this.status === AuctionStatus.ACTIVE && now < this.endsAtMs;
  }

  close(now = Date.now()) {
    if (this.status === AuctionStatus.CLOSED) return;
    if (now >= this.endsAtMs) {
      this.status = AuctionStatus.CLOSED;
      if (this.currentHighestBid) this.winnerUserId = this.currentHighestBid.bidderId;
    }
  }
}
