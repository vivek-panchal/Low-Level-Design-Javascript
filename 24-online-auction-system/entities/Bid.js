export class Bid {
  constructor(id, bidderId, amount) {
    this.id = id;
    this.bidderId = bidderId;
    this.amount = amount;
    this.timestamp = Date.now();
  }
}
