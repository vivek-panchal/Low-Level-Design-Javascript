import { OrderStatus } from './enums/OrderStatus.js';
import { Order } from './entities/Order.js';
import { DeliveryMetaData } from './DeliveryMetaData.js';
import { NotificationManager } from './managers/NotificationManager.js';
import { DeliveryPartnerManager } from './managers/DeliveryPartnerManager.js';
import { createLocationBasedDeliveryChargeStrategy } from './strategies/locationBasedDeliveryChargeStrategy.js';
import { createLocationBasedDeliveryPartnerMatchingStrategy } from './strategies/locationBasedDeliveryPartnerMatchingStrategy.js';

export class FoodDeliveryService {
  static #instance = null;

  static getInstance() {
    if (!FoodDeliveryService.#instance) {
      FoodDeliveryService.#instance = new FoodDeliveryService();
    }
    return FoodDeliveryService.#instance;
  }

  static resetInstance() {
    FoodDeliveryService.#instance = null;
  }

  constructor() {
    /** @type {Map<string, import('./entities/User.js').User>} */
    this.users = new Map();
    /** @type {Map<string, import('./entities/Restaurant.js').Restaurant>} */
    this.restaurants = new Map();
    /** @type {Map<string, import('./entities/Order.js').Order>} */
    this.orders = new Map();

    this.notificationManager = new NotificationManager();
    this.deliveryPartnerManager = new DeliveryPartnerManager();
    this.deliveryChargeStrategy = createLocationBasedDeliveryChargeStrategy();
    this.partnerMatchingStrategy = createLocationBasedDeliveryPartnerMatchingStrategy(this.deliveryPartnerManager);
  }

  /**
   * @param {import('./entities/User.js').User} user
   */
  registerUser(user) {
    this.users.set(user.id, user);
    return user;
  }

  /**
   * @param {import('./entities/Restaurant.js').Restaurant} restaurant
   */
  registerRestaurant(restaurant) {
    this.restaurants.set(restaurant.id, restaurant);
    return restaurant;
  }

  /**
   * @param {import('./entities/DeliveryPartner.js').DeliveryPartner} partner
   */
  registerDeliveryPartner(partner) {
    this.deliveryPartnerManager.register(partner);
    return partner;
  }

  /**
   * @param {string} userId
   * @param {string} restaurantId
   * @param {{ dishId: string, quantity: number }[]} lines
   */
  placeOrder(userId, restaurantId, lines) {
    const user = this.users.get(userId);
    const restaurant = this.restaurants.get(restaurantId);
    if (!user || !restaurant) {
      throw new Error('User or restaurant not found');
    }
    if (!restaurant.menu) {
      throw new Error('Restaurant has no menu');
    }

    /** @type {Map<string, { dish: import('./entities/Dish.js').Dish, quantity: number }>} */
    const orderLines = new Map();
    for (const { dishId, quantity } of lines) {
      if (quantity < 1) throw new Error('Invalid quantity');
      const dish = restaurant.menu.getDish(dishId);
      if (!dish) throw new Error(`Dish not on menu: ${dishId}`);
      orderLines.set(dishId, { dish, quantity });
    }

    const order = new Order(user, restaurant, orderLines);
    this.orders.set(order.id, order);
    order.status = OrderStatus.ORDERED;

    this.notificationManager.notify(order.id, `Order placed — food total $${order.foodTotal.toFixed(2)}`);

    restaurant.prepareFood(order.id, this.notificationManager);
    order.status = OrderStatus.ACCEPTED;

    const meta = new DeliveryMetaData(order.id, user.location, restaurant.location);
    const partners = this.partnerMatchingStrategy.matchDeliveryPartners(meta);
    const partner = partners[0];
    if (!partner) {
      throw new Error('No delivery partner available');
    }

    order.deliveryCharge = this.deliveryChargeStrategy.calculateDeliveryCharge(meta);
    partner.available = false;
    order.deliveryPartner = partner;
    order.status = OrderStatus.ON_THE_WAY;

    partner.performDelivery(order.id, meta, this.notificationManager);

    partner.available = true;
    order.status = OrderStatus.DELIVERED;

    const total = order.foodTotal + order.deliveryCharge;
    this.notificationManager.notify(order.id, `Paid: food $${order.foodTotal.toFixed(2)} + delivery $${order.deliveryCharge.toFixed(2)} = $${total.toFixed(2)}`);

    return order;
  }

  /**
   * @param {string} orderId
   */
  getOrder(orderId) {
    return this.orders.get(orderId) ?? null;
  }
}
