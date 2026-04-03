import { Aircraft } from './entities/Aircraft.js';
import { Flight } from './entities/Flight.js';
import { Passenger } from './entities/Passenger.js';
import { Booking } from './entities/Booking.js';
import { SeatStatus } from './enums/SeatStatus.js';
import { BookingStatus } from './enums/BookingStatus.js';

export class AirlineManagementSystem {
  static #instance;

  static getInstance() {
    if (!AirlineManagementSystem.#instance) AirlineManagementSystem.#instance = new AirlineManagementSystem();
    return AirlineManagementSystem.#instance;
  }

  static resetInstance() {
    AirlineManagementSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Flight>} */
    this.flights = new Map();
    /** @type {Map<string, Passenger>} */
    this.passengers = new Map();
    /** @type {Map<string, Booking>} */
    this.bookings = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerPassenger(name, email, phone) {
    const p = new Passenger(this.id('p'), name, email, phone);
    this.passengers.set(p.id, p);
    return p;
  }

  addFlight(flightNumber, source, destination, departureDay, aircraft) {
    const f = new Flight(this.id('fl'), flightNumber, source, destination, departureDay, aircraft);
    this.flights.set(f.id, f);
    return f;
  }

  searchFlights(source, destination, departureDay) {
    return [...this.flights.values()].filter(
      (f) => f.source === source && f.destination === destination && f.departureDay === departureDay
    );
  }

  bookSeat(passengerId, flightId, seatNumber, paymentMeta) {
    const pass = this.#passenger(passengerId);
    const flight = this.#flight(flightId);
    const seat = flight.seats.find((s) => s.seatNumber === seatNumber);
    if (!seat || seat.status !== SeatStatus.AVAILABLE) throw new Error('Seat not available');
    if (!paymentMeta?.ok) throw new Error('Payment failed');
    seat.status = SeatStatus.OCCUPIED;
    const b = new Booking(this.id('bk'), pass.id, flight.id, seatNumber, seat.price);
    b.paymentRef = paymentMeta.ref ?? `pay_${Date.now()}`;
    this.bookings.set(b.id, b);
    return b;
  }

  cancelBooking(bookingId, refundMeta) {
    const b = this.bookings.get(bookingId);
    if (!b || b.status !== BookingStatus.CONFIRMED) throw new Error('Invalid booking');
    const flight = this.#flight(b.flightId);
    const seat = flight.seats.find((s) => s.seatNumber === b.seatNumber);
    if (seat) seat.status = SeatStatus.AVAILABLE;
    b.cancel();
    return { bookingId, refund: refundMeta?.full !== false ? b.pricePaid : 0 };
  }

  setPassengerBaggage(passengerId, kg) {
    const p = this.#passenger(passengerId);
    p.baggageKg = kg;
    return p;
  }

  #flight(id) {
    const f = this.flights.get(id);
    if (!f) throw new Error('Flight not found');
    return f;
  }

  #passenger(id) {
    const p = this.passengers.get(id);
    if (!p) throw new Error('Passenger not found');
    return p;
  }
}
