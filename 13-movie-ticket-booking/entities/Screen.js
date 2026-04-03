export class Screen {
  constructor(id) {
    this.id = id;
    /** @type {import('./Seat.js').Seat[]} */
    this.seats = [];
  }

  /**
   * @param {import('./Seat.js').Seat} seat
   */
  addSeat(seat) {
    this.seats.push(seat);
  }
}
