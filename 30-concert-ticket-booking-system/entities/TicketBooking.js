import { BookingStatus } from '../enums/BookingStatus.js';

export class TicketBooking {
  constructor(id, userId, concertId, seatIds, totalPrice) {
    this.id = id;
    this.userId = userId;
    this.concertId = concertId;
    this.seatIds = seatIds;
    this.totalPrice = totalPrice;
    this.status = BookingStatus.CONFIRMED;
    this.confirmationCode = `CONF-${id}`;
  }

  cancel() {
    this.status = BookingStatus.CANCELLED;
  }
}
