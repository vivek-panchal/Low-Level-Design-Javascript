import { MenuItem } from './entities/MenuItem.js';
import { Order } from './entities/Order.js';
import { TableReservation } from './entities/TableReservation.js';
import { PaymentRecord } from './entities/PaymentRecord.js';
import { Staff } from './entities/Staff.js';
import { Ingredient } from './entities/Ingredient.js';
import { OrderStatus } from './enums/OrderStatus.js';
import { PaymentMethod } from './enums/PaymentMethod.js';
import { PaymentStatus } from './enums/PaymentStatus.js';

export class RestaurantService {
  static #instance;

  static getInstance() {
    if (!RestaurantService.#instance) RestaurantService.#instance = new RestaurantService();
    return RestaurantService.#instance;
  }

  static resetInstance() {
    RestaurantService.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, MenuItem>} */
    this.menu = new Map();
    /** @type {Map<string, Order>} */
    this.orders = new Map();
    /** @type {Map<string, TableReservation>} */
    this.reservations = new Map();
    /** @type {Map<string, PaymentRecord>} */
    this.payments = new Map();
    /** @type {Map<string, Staff>} */
    this.staff = new Map();
    /** @type {Map<string, Ingredient>} */
    this.inventory = new Map();
    this.kitchenLog = [];
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  addMenuItem(name, description, price) {
    const m = new MenuItem(this.id('mi'), name, description, price);
    this.menu.set(m.id, m);
    return m;
  }

  getMenu() {
    return [...this.menu.values()].filter((m) => m.available);
  }

  placeOrder(menuItemIdsWithQty) {
    const lineItems = [];
    for (const { menuItemId, qty } of menuItemIdsWithQty) {
      const mi = this.menu.get(menuItemId);
      if (!mi || !mi.available) throw new Error(`Bad menu item ${menuItemId}`);
      lineItems.push({ menuItemId: mi.id, name: mi.name, price: mi.price, qty });
    }
    const o = new Order(this.id('ord'), lineItems);
    this.orders.set(o.id, o);
    this.notifyKitchen(`New order ${o.id}`);
    return o;
  }

  updateOrderStatus(orderId, status) {
    const o = this.orders.get(orderId);
    if (!o) throw new Error('Order not found');
    if (!Object.values(OrderStatus).includes(status)) throw new Error(`Invalid status: ${status}`);
    const allowed = {
      [OrderStatus.PENDING]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
      [OrderStatus.READY]: [OrderStatus.COMPLETED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: []
    };
    if (!allowed[o.status]?.includes(status)) throw new Error(`Cannot transition ${o.status} -> ${status}`);
    o.status = status;
    this.notifyStaff(`Order ${orderId} -> ${status}`);
    return o;
  }

  makeReservation(customerName, contact, partySize, timeIso) {
    const r = new TableReservation(this.id('res'), customerName, contact, partySize, timeIso);
    this.reservations.set(r.id, r);
    return r;
  }

  processPayment(orderId, method, meta) {
    const o = this.orders.get(orderId);
    if (!o) throw new Error('Order not found');
    if (o.status === OrderStatus.CANCELLED) throw new Error('Cannot pay for a cancelled order');
    if (o.status === OrderStatus.COMPLETED) throw new Error('Order already completed');
    const pay = new PaymentRecord(this.id('pay'), orderId, o.total, method);
    if (method === PaymentMethod.CREDIT_CARD && !meta?.last4) pay.status = PaymentStatus.FAILED;
    else pay.status = PaymentStatus.COMPLETED;
    this.payments.set(pay.id, pay);
    if (pay.status === PaymentStatus.COMPLETED) o.status = OrderStatus.COMPLETED;
    return pay;
  }

  addStaff(name, role, contact) {
    const s = new Staff(this.id('st'), name, role, contact);
    this.staff.set(s.id, s);
    return s;
  }

  stockIngredient(name, units) {
    const ing = new Ingredient(this.id('ing'), name, units);
    this.inventory.set(ing.id, ing);
    return ing;
  }

  useIngredient(ingredientId, units) {
    const ing = this.inventory.get(ingredientId);
    if (!ing || ing.unitsInStock < units) throw new Error('Insufficient inventory');
    ing.unitsInStock -= units;
    return ing;
  }

  salesReport() {
    let total = 0;
    let n = 0;
    for (const p of this.payments.values()) {
      if (p.status === PaymentStatus.COMPLETED) {
        total += p.amount;
        n++;
      }
    }
    return { completedPayments: n, revenue: total };
  }

  notifyKitchen(msg) {
    this.kitchenLog.push(msg);
  }

  notifyStaff(msg) {
    this.kitchenLog.push(`[staff] ${msg}`);
  }
}
