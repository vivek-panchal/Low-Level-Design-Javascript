export class Stock {
  constructor(symbol, name, price) {
    this.symbol = symbol;
    this.name = name;
    this.price = price;
  }

  updatePrice(p) {
    this.price = p;
  }
}
