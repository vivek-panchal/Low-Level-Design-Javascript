import { BookingStatus } from '../enums/BookingStatus.js';

export class Booking {
  constructor(id, passengerId, flightId, seatNumber, pricePaid) {
    this.id = id;
    this.passengerId = passengerId;
    this.flightId = flightId;
    this.seatNumber = seatNumber;
    this.pricePaid = pricePaid;
    this.status = BookingStatus.CONFIRMED;
    this.paymentRef = '';
  }

  cancel() {
    this.status = BookingStatus.CANCELLED;
  }
}
