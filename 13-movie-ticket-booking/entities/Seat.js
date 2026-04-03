import { SeatStatus } from '../enums/SeatStatus.js';

export class Seat {
  /**
   * @param {string} id
   * @param {number} row
   * @param {number} col
   * @param {{ name: string, price: number }} type
   */
  constructor(id, row, col, type) {
    this.id = id;
    this.row = row;
    this.col = col;
    this.type = type;
    this.status = SeatStatus.AVAILABLE;
  }
}
