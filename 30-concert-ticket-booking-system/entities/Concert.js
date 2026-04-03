import { ConcertSeat } from './ConcertSeat.js';
import { SeatType } from '../enums/SeatType.js';

export class Concert {
  constructor(id, artist, venue, dateTimeIso) {
    this.id = id;
    this.artist = artist;
    this.venue = venue;
    this.dateTimeIso = dateTimeIso;
    /** @type {ConcertSeat[]} */
    this.seats = [];
  }

  addSeatRow(prefix, count, type, basePrice, idGen) {
    for (let i = 1; i <= count; i++) {
      const mult = type === SeatType.VIP ? 3 : type === SeatType.PREMIUM ? 1.5 : 1;
      const sid = idGen ? idGen() : `${this.id}_${prefix}${i}`;
      this.seats.push(new ConcertSeat(sid, `${prefix}${i}`, type, Math.round(basePrice * mult)));
    }
  }

  availableSeats() {
    return this.seats.filter((s) => s.status === 'AVAILABLE');
  }

  soldOut() {
    return this.availableSeats().length === 0;
  }
}
