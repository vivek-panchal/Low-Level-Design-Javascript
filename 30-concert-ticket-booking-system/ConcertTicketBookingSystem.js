import { ConcertUser } from './entities/ConcertUser.js';
import { Concert } from './entities/Concert.js';
import { TicketBooking } from './entities/TicketBooking.js';
import { SeatStatus } from './enums/SeatStatus.js';
import { SeatType } from './enums/SeatType.js';

export class ConcertTicketBookingSystem {
  static #instance;

  static getInstance() {
    if (!ConcertTicketBookingSystem.#instance) ConcertTicketBookingSystem.#instance = new ConcertTicketBookingSystem();
    return ConcertTicketBookingSystem.#instance;
  }

  static resetInstance() {
    ConcertTicketBookingSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, ConcertUser>} */
    this.users = new Map();
    /** @type {Map<string, Concert>} */
    this.concerts = new Map();
    /** @type {Map<string, TicketBooking>} */
    this.bookings = new Map();
    /** @type {Map<string, string[]>} concertId -> FIFO userIds */
    this.waitlists = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerUser(name, email) {
    const u = new ConcertUser(this.id('u'), name, email);
    this.users.set(u.id, u);
    return u;
  }

  addConcert(artist, venue, dateTimeIso) {
    const c = new Concert(this.id('c'), artist, venue, dateTimeIso);
    const nextSeat = () => this.id('seat');
    c.addSeatRow('R', 5, SeatType.REGULAR, 80, nextSeat);
    c.addSeatRow('P', 3, SeatType.PREMIUM, 80, nextSeat);
    c.addSeatRow('V', 2, SeatType.VIP, 80, nextSeat);
    this.concerts.set(c.id, c);
    return c;
  }

  searchConcerts({ artist, venue, datePrefix } = {}) {
    return [...this.concerts.values()].filter((c) => {
      if (artist && !c.artist.toLowerCase().includes(artist.toLowerCase())) return false;
      if (venue && !c.venue.toLowerCase().includes(venue.toLowerCase())) return false;
      if (datePrefix && !c.dateTimeIso.startsWith(datePrefix)) return false;
      return true;
    });
  }

  joinWaitlist(concertId, userId) {
    const c = this.#concert(concertId);
    this.#user(userId);
    if (!c.soldOut()) throw new Error('Tickets still available — use book');
    const wl = this.waitlists.get(concertId) ?? [];
    if (wl.includes(userId)) throw new Error('Already on waitlist');
    wl.push(userId);
    this.waitlists.set(concertId, wl);
    return wl.length;
  }

  bookTickets(userId, concertId, seatIds, payment) {
    const u = this.#user(userId);
    const c = this.#concert(concertId);
    if (!payment?.success) throw new Error('Payment failed');
    const seats = [];
    for (const sid of seatIds) {
      const seat = c.seats.find((s) => s.id === sid);
      if (!seat || seat.status !== SeatStatus.AVAILABLE) throw new Error(`Seat not available: ${sid}`);
      seats.push(seat);
    }
    let total = 0;
    for (const s of seats) {
      s.status = SeatStatus.BOOKED;
      total += s.price;
    }
    const b = new TicketBooking(this.id('tb'), u.id, c.id, seatIds, total);
    this.bookings.set(b.id, b);
    this.sendConfirmation(u.email, b.confirmationCode);
    return b;
  }

  cancelBooking(bookingId) {
    const b = this.bookings.get(bookingId);
    if (!b) throw new Error('Booking not found');
    if (b.status !== 'CONFIRMED') throw new Error('Booking already cancelled');
    const c = this.concerts.get(b.concertId);
    for (const sid of b.seatIds) {
      const seat = c?.seats.find((s) => s.id === sid);
      if (seat) seat.status = SeatStatus.AVAILABLE;
    }
    b.cancel();
    this.#promoteWaitlist(c);
    return b;
  }

  sendConfirmation(email, code) {
    return { email, channel: 'EMAIL', code };
  }

  #promoteWaitlist(concert) {
    if (!concert) return;
    const wl = this.waitlists.get(concert.id);
    if (!wl?.length) return;
    const userId = wl.shift();
    this.waitlists.set(concert.id, wl);
    const user = this.users.get(userId);
    if (user) {
      this.sendConfirmation(user.email, `WAITLIST_PROMOTED_${concert.id}`);
    }
  }

  #user(id) {
    const u = this.users.get(id);
    if (!u) throw new Error('User not found');
    return u;
  }

  #concert(id) {
    const c = this.concerts.get(id);
    if (!c) throw new Error('Concert not found');
    return c;
  }
}
