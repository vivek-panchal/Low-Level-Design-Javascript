export class DeliveryMetaData {
  /**
   * @param {string} orderId
   * @param {import('./Location.js').Location} userLoc
   * @param {import('./Location.js').Location} restaurantLoc
   */
  constructor(orderId, userLoc, restaurantLoc) {
    this.orderId = orderId;
    this.userLoc = userLoc;
    this.restaurantLoc = restaurantLoc;
  }
}
