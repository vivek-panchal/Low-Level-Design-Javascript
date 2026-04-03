import { ShoppingCart } from './ShoppingCart.js';

export class User {
  constructor(id, name, email, password) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.cart = new ShoppingCart();
    /** @type {string[]} order ids */
    this.orderIds = [];
  }
}
