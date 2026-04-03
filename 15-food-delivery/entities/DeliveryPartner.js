export class DeliveryPartner {
  /**
   * @param {string} name
   * @param {import('../Location.js').Location} location
   */
  constructor(name, location) {
    this.id = name;
    this.name = name;
    this.location = location;
    this.available = true;
  }

  /**
   * @param {string} orderId
   * @param {import('../DeliveryMetaData.js').DeliveryMetaData} meta
   * @param {import('../managers/NotificationManager.js').NotificationManager} notificationManager
   */
  performDelivery(orderId, meta, notificationManager) {
    const { restaurantLoc, userLoc } = meta;
    notificationManager.notify(
      orderId,
      `${this.name}: going to pick up from ${restaurantLoc.latitude.toFixed(4)},${restaurantLoc.longitude.toFixed(4)}`
    );
    notificationManager.notify(orderId, `${this.name}: picked up order`);
    notificationManager.notify(orderId, `${this.name}: on the way to customer`);
    notificationManager.notify(
      orderId,
      `${this.name}: reached ${userLoc.latitude.toFixed(4)},${userLoc.longitude.toFixed(4)}`
    );
    notificationManager.notify(orderId, `${this.name}: delivered — enjoy your meal!`);
  }
}
