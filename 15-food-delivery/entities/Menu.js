export class Menu {
  constructor() {
    /** @type {import('./Dish.js').Dish[]} */
    this.dishes = [];
  }

  /**
   * @param {import('./Dish.js').Dish} dish
   */
  addDish(dish) {
    this.dishes.push(dish);
  }

  /**
   * @param {string} dishId
   */
  getDish(dishId) {
    return this.dishes.find((d) => d.id === dishId) ?? null;
  }
}
