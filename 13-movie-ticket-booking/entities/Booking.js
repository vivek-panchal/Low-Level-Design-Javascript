import { randomUUID } from 'crypto';
import { SeatStatus } from '../enums/SeatStatus.js';

export class Booking {
  /**
   * @param {BookingBuilder} builder
   */
  constructor(builder) {
    this.id = builder.id ?? randomUUID();
    this.user = builder.user;
    this.show = builder.show;
    this.seats = builder.seats;
    this.totalAmount = builder.totalAmount;
    this.payment = builder.payment;
  }

  confirmBooking() {
    for (const seat of this.seats) {
      seat.status = SeatStatus.BOOKED;
    }
  }
}

export class BookingBuilder {
  constructor() {
    this.id = undefined;
    /** @type {import('./User.js').User | undefined} */
    this.user = undefined;
    /** @type {import('./Show.js').Show | undefined} */
    this.show = undefined;
    /** @type {import('./Seat.js').Seat[] | undefined} */
    this.seats = undefined;
    this.totalAmount = 0;
    /** @type {import('./Payment.js').Payment | undefined} */
    this.payment = undefined;
  }

  setId(id) {
    this.id = id;
    return this;
  }

  setUser(user) {
    this.user = user;
    return this;
  }

  setShow(show) {
    this.show = show;
    return this;
  }

  setSeats(seats) {
    this.seats = seats;
    return this;
  }

  setTotalAmount(totalAmount) {
    this.totalAmount = totalAmount;
    return this;
  }

  setPayment(payment) {
    this.payment = payment;
    return this;
  }

  build() {
    return new Booking(this);
  }
}
