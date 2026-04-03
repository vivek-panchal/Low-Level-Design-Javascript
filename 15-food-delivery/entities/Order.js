import { randomUUID } from 'crypto';
import { OrderStatus } from '../enums/OrderStatus.js';

export class Order {
  /**
   * @param {import('./User.js').User} user
   * @param {import('./Restaurant.js').Restaurant} restaurant
   * @param {Map<string, { dish: import('./Dish.js').Dish, quantity: number }>} lines
   */
  constructor(user, restaurant, lines) {
    this.id = randomUUID();
    this.user = user;
    this.restaurant = restaurant;
    this.lines = lines;
    this.status = OrderStatus.PLACED;
    this.foodTotal = 0;
    for (const { dish, quantity } of lines.values()) {
      this.foodTotal += dish.price * quantity;
    }
    this.deliveryCharge = 0;
    /** @type {import('./DeliveryPartner.js').DeliveryPartner | null} */
    this.deliveryPartner = null;
  }
}
