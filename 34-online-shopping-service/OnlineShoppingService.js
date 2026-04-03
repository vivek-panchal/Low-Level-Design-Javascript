import { User } from './entities/User.js';
import { Product } from './entities/Product.js';
import { Order } from './entities/Order.js';
import { OrderStatus } from './enums/OrderStatus.js';
import { CreditCardPayment } from './payment/CreditCardPayment.js';

export class OnlineShoppingService {
  static #instance;

  static getInstance() {
    if (!OnlineShoppingService.#instance) OnlineShoppingService.#instance = new OnlineShoppingService();
    return OnlineShoppingService.#instance;
  }

  static resetInstance() {
    OnlineShoppingService.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, User>} */
    this.users = new Map();
    /** @type {Map<string, Product>} */
    this.products = new Map();
    /** @type {Map<string, Order>} */
    this.orders = new Map();
    this.payment = new CreditCardPayment();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerUser(name, email, password) {
    const u = new User(this.id('u'), name, email, password);
    this.users.set(u.id, u);
    return u;
  }

  addProduct(name, description, price, quantity, category) {
    const p = new Product(this.id('prod'), name, description, price, quantity, category);
    this.products.set(p.id, p);
    return p;
  }

  searchProducts({ keyword, category, maxPrice } = {}) {
    return [...this.products.values()].filter((p) => {
      if (category && p.category !== category) return false;
      if (maxPrice != null && p.price > maxPrice) return false;
      if (keyword) {
        const k = keyword.toLowerCase();
        if (!p.name.toLowerCase().includes(k) && !p.description.toLowerCase().includes(k)) return false;
      }
      return true;
    });
  }

  addToCart(userId, productId, qty) {
    const u = this.#user(userId);
    const prod = this.#prod(productId);
    const inCart = u.cart.lines.get(productId)?.qty ?? 0;
    if (prod.quantity < inCart + qty) throw new Error('Not enough inventory for cart');
    u.cart.add(prod.id, prod.name, prod.price, qty);
    return u.cart.total();
  }

  checkout(userId, paymentMeta) {
    const u = this.#user(userId);
    const items = u.cart.toOrderItems();
    if (!items.length) throw new Error('Empty cart');
    const total = u.cart.total();
    const pay = this.payment.pay(total, paymentMeta);
    if (!pay.success) throw new Error(pay.message || 'Payment failed');

    const order = new Order(this.id('ord'), u.id, items, total);
    order.status = OrderStatus.PAID;
    order.paymentRef = pay.ref;
    const reserved = [];
    try {
      for (const line of items) {
        this.#prod(line.productId).reserve(line.qty);
        reserved.push(line);
      }
    } catch (err) {
      for (const done of reserved) {
        this.#prod(done.productId).release(done.qty);
      }
      throw err;
    }
    u.cart.clear();
    this.orders.set(order.id, order);
    u.orderIds.push(order.id);
    return order;
  }

  shipOrder(orderId) {
    const o = this.#order(orderId);
    if (o.status !== OrderStatus.PAID) throw new Error('Cannot ship');
    o.status = OrderStatus.SHIPPED;
    return o;
  }

  getUserOrders(userId) {
    const u = this.#user(userId);
    return u.orderIds.map((id) => this.orders.get(id)).filter(Boolean);
  }

  #user(id) {
    const x = this.users.get(id);
    if (!x) throw new Error('User not found');
    return x;
  }

  #prod(id) {
    const x = this.products.get(id);
    if (!x) throw new Error('Product not found');
    return x;
  }

  #order(id) {
    const x = this.orders.get(id);
    if (!x) throw new Error('Order not found');
    return x;
  }
}
