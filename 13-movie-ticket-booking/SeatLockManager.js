import { SeatStatus } from './enums/SeatStatus.js';

const LOCK_TIMEOUT_MS = 500;

export class SeatLockManager {
  constructor() {
    /** @type {Map<import('./entities/Show.js').Show, Map<import('./entities/Seat.js').Seat, string>>} */
    this.lockedSeats = new Map();
    /** @type {ReturnType<typeof setTimeout>[]} */
    this._timeouts = [];
  }

  shutdown() {
    for (const t of this._timeouts) {
      clearTimeout(t);
    }
    this._timeouts.length = 0;
    console.log('Shutting down SeatLockProvider scheduler.');
  }

  /**
   * @param {import('./entities/Show.js').Show} show
   * @param {import('./entities/Seat.js').Seat[]} seats
   * @param {string} userId
   * @returns {boolean}
   */
  lockSeats(show, seats, userId) {
    for (const seat of seats) {
      if (seat.status !== SeatStatus.AVAILABLE) {
        console.log(`Seat ${seat.id} is not available.`);
        return false;
      }
    }
    for (const seat of seats) {
      seat.status = SeatStatus.LOCKED;
    }
    if (!this.lockedSeats.has(show)) {
      this.lockedSeats.set(show, new Map());
    }
    const showLocks = this.lockedSeats.get(show);
    for (const seat of seats) {
      showLocks.set(seat, userId);
    }
    const handle = setTimeout(() => {
      this.unlockSeats(show, seats, userId);
    }, LOCK_TIMEOUT_MS);
    this._timeouts.push(handle);
    console.log(`Locked seats: ${seats.map((s) => s.id).join(', ')} for user ${userId}`);
    return true;
  }

  /**
   * @param {import('./entities/Show.js').Show} show
   * @param {import('./entities/Seat.js').Seat[]} seats
   * @param {string} userId
   */
  unlockSeats(show, seats, userId) {
    const showLocks = this.lockedSeats.get(show);
    if (!showLocks) return;
    for (const seat of seats) {
      if (showLocks.has(seat) && showLocks.get(seat) === userId) {
        showLocks.delete(seat);
        if (seat.status === SeatStatus.LOCKED) {
          seat.status = SeatStatus.AVAILABLE;
          console.log(`Unlocked seat: ${seat.id} due to timeout.`);
        } else {
          console.log(`Unlocked seat: ${seat.id} due to booking completion.`);
        }
      }
    }
    if (showLocks.size === 0) {
      this.lockedSeats.delete(show);
    }
  }
}
