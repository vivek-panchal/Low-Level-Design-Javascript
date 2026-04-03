export class Restaurant {
  /**
   * @param {string} name
   * @param {import('../Location.js').Location} location
   */
  constructor(name, location) {
    this.id = name;
    this.name = name;
    this.location = location;
    /** @type {import('./Menu.js').Menu | null} */
    this.menu = null;
    this.isAvailable = true;
  }

  /**
   * @param {import('./Menu.js').Menu} menu
   */
  setMenu(menu) {
    this.menu = menu;
  }

  /**
   * Kitchen prep simulation (reference: `Restaurant::prepareFood` in Swiggy-Zomato LLD).
   * @param {string} orderId
   * @param {import('../managers/NotificationManager.js').NotificationManager} notificationManager
   */
  prepareFood(orderId, notificationManager) {
    console.log(`Restaurant ${this.name}: accepting order ${orderId} and starting prep`);
    notificationManager.notify(orderId, 'Food is being prepared in restaurant');
    notificationManager.notify(orderId, 'Food is ready and can be picked up from restaurant');
  }
}
