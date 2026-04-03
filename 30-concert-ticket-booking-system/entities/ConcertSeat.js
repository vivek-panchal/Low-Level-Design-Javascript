import { SeatStatus } from '../enums/SeatStatus.js';

export class ConcertSeat {
  constructor(id, seatNumber, seatType, price) {
    this.id = id;
    this.seatNumber = seatNumber;
    this.seatType = seatType;
    this.price = price;
    this.status = SeatStatus.AVAILABLE;
  }
}
