import { Guest } from './entities/Guest.js';
import { Room } from './entities/Room.js';
import { Reservation } from './entities/Reservation.js';
import { RoomStatus } from './enums/RoomStatus.js';
import { ReservationStatus } from './enums/ReservationStatus.js';
import { CashPayment, CreditCardPayment, OnlinePayment } from './payment/PaymentStrategy.js';
import { nightsInclusive, parseDay, rangesOverlap } from './util/dates.js';

export class HotelManagementSystem {
  static #instance;

  static getInstance() {
    if (!HotelManagementSystem.#instance) HotelManagementSystem.#instance = new HotelManagementSystem();
    return HotelManagementSystem.#instance;
  }

  static resetInstance() {
    HotelManagementSystem.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Guest>} */
    this.guests = new Map();
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
    /** @type {Map<string, Reservation>} */
    this.reservations = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
    this.paymentMethods = {
      cash: new CashPayment(),
      cc: new CreditCardPayment(),
      online: new OnlinePayment()
    };
  }

  addGuest(name, email, phone) {
    const g = new Guest(this.id('g'), name, email, phone);
    this.guests.set(g.id, g);
    return g;
  }

  addRoom(roomType, pricePerNight) {
    const r = new Room(this.id('room'), roomType, pricePerNight);
    this.rooms.set(r.id, r);
    return r;
  }

  bookRoom(guestId, roomId, checkIn, checkOut) {
    const g = this.#guest(guestId);
    const room = this.#room(roomId);
    const ci = parseDay(checkIn);
    const co = parseDay(checkOut);
    if (this.#roomBookedOverlap(roomId, ci, co, null)) throw new Error('Room not available for dates');
    const nights = nightsInclusive(ci, co);
    const res = new Reservation(this.id('res'), g.id, room.id, ci, co);
    res.totalAmount = nights * room.pricePerNight;
    this.reservations.set(res.id, res);
    room.status = RoomStatus.BOOKED;
    return res;
  }

  processPayment(reservationId, methodKey, meta) {
    const res = this.reservations.get(reservationId);
    if (!res || res.status !== ReservationStatus.CONFIRMED) throw new Error('Invalid reservation');
    const proc = this.paymentMethods[methodKey] ?? this.paymentMethods.cash;
    const out = proc.pay(res.totalAmount, meta);
    if (!out.success) throw new Error(out.message || 'Payment failed');
    return out;
  }

  checkIn(reservationId) {
    const res = this.#activeRes(reservationId);
    const room = this.#room(res.roomId);
    if (room.status !== RoomStatus.BOOKED) throw new Error('Room not in BOOKED state');
    room.status = RoomStatus.OCCUPIED;
    res.status = ReservationStatus.CHECKED_IN;
    return res;
  }

  checkOut(reservationId) {
    const res = this.reservations.get(reservationId);
    if (!res || res.status !== ReservationStatus.CHECKED_IN) throw new Error('Guest not checked in');
    const room = this.#room(res.roomId);
    room.status = RoomStatus.AVAILABLE;
    res.status = ReservationStatus.COMPLETED;
    return res;
  }

  cancelReservation(reservationId) {
    const res = this.reservations.get(reservationId);
    if (!res || res.status !== ReservationStatus.CONFIRMED) throw new Error('Cannot cancel');
    res.cancel();
    const room = this.#room(res.roomId);
    if (room.status === RoomStatus.BOOKED) room.status = RoomStatus.AVAILABLE;
    return res;
  }

  reportOccupancy() {
    const by = { AVAILABLE: 0, BOOKED: 0, OCCUPIED: 0 };
    for (const r of this.rooms.values()) by[r.status]++;
    return { rooms: by, activeReservations: [...this.reservations.values()].filter((r) => r.status === ReservationStatus.CONFIRMED).length };
  }

  #roomBookedOverlap(roomId, start, end, excludeResId) {
    for (const r of this.reservations.values()) {
      if (r.roomId !== roomId || r.status !== ReservationStatus.CONFIRMED) continue;
      if (excludeResId && r.id === excludeResId) continue;
      if (rangesOverlap(start, end, r.checkIn, r.checkOut)) return true;
    }
    return false;
  }

  #guest(id) {
    const g = this.guests.get(id);
    if (!g) throw new Error('Guest not found');
    return g;
  }

  #room(id) {
    const r = this.rooms.get(id);
    if (!r) throw new Error('Room not found');
    return r;
  }

  #activeRes(id) {
    const r = this.reservations.get(id);
    if (!r || r.status !== ReservationStatus.CONFIRMED) throw new Error('Reservation not active');
    return r;
  }
}
