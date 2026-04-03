import { ReservationStatus } from '../enums/ReservationStatus.js';

export class Reservation {
  constructor(id, customerId, carId, startDate, endDate, totalPrice, paymentReference) {
    this.id = id;
    this.customerId = customerId;
    this.carId = carId;
    /** @type {string} YYYY-MM-DD */
    this.startDate = startDate;
    /** @type {string} YYYY-MM-DD */
    this.endDate = endDate;
    this.totalPrice = totalPrice;
    this.paymentReference = paymentReference;
    this.status = ReservationStatus.ACTIVE;
  }
}
