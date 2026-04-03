import { randomUUID } from 'crypto';

export class Dish {
  /**
   * @param {string} name
   * @param {import('../enums/Cuisine.js').Cuisine[keyof import('../enums/Cuisine.js').Cuisine]} cuisine
   * @param {number} price
   */
  constructor(name, cuisine, price) {
    this.id = randomUUID();
    this.name = name;
    this.cuisine = cuisine;
    this.price = price;
  }
}
