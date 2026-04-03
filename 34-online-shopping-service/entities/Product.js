export class Product {
  constructor(id, name, description, price, quantity, category) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.quantity = quantity;
    this.category = category;
  }

  reserve(qty) {
    if (this.quantity < qty) throw new Error('Insufficient stock');
    this.quantity -= qty;
  }

  release(qty) {
    this.quantity += qty;
  }
}
