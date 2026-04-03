import { SeatStatus } from '../enums/SeatStatus.js';

export class FlightSeat {
  constructor(seatNumber, price) {
    this.seatNumber = seatNumber;
    this.price = price;
    this.status = SeatStatus.AVAILABLE;
  }
}
