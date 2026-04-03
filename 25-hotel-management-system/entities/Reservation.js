import { ReservationStatus } from '../enums/ReservationStatus.js';

export class Reservation {
  constructor(id, guestId, roomId, checkIn, checkOut) {
    this.id = id;
    this.guestId = guestId;
    this.roomId = roomId;
    this.checkIn = checkIn;
    this.checkOut = checkOut;
    this.status = ReservationStatus.CONFIRMED;
    this.totalAmount = 0;
  }

  cancel() {
    this.status = ReservationStatus.CANCELLED;
  }
}
