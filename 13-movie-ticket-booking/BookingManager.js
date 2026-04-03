import { Booking, BookingBuilder } from './entities/Booking.js';
import { PaymentStatus } from './enums/PaymentStatus.js';

export class BookingManager {
  /**
   * @param {import('./SeatLockManager.js').SeatLockManager} seatLockManager
   */
  constructor(seatLockManager) {
    this.seatLockManager = seatLockManager;
  }

  /**
   * @param {import('./entities/User.js').User} user
   * @param {import('./entities/Show.js').Show} show
   * @param {import('./entities/Seat.js').Seat[]} seats
   * @param {{ pay(amount: number): import('./entities/Payment.js').Payment }} paymentStrategy
   * @returns {import('./entities/Booking.js').Booking | null}
   */
  createBooking(user, show, seats, paymentStrategy) {
    if (!this.seatLockManager.lockSeats(show, seats, user.id)) {
      return null;
    }

    const totalAmount = show.pricingStrategy.calculatePrice(seats);
    const payment = paymentStrategy.pay(totalAmount);

    if (payment.status !== PaymentStatus.SUCCESS) {
      console.log('Payment failed. Please try again.');
      this.seatLockManager.unlockSeats(show, seats, user.id);
      return null;
    }

    const booking = new BookingBuilder()
      .setUser(user)
      .setShow(show)
      .setSeats(seats)
      .setTotalAmount(totalAmount)
      .setPayment(payment)
      .build();

    booking.confirmBooking();
    this.seatLockManager.unlockSeats(show, seats, user.id);
    return booking;
  }
}
