import { inferDirection } from './Direction.js';

export class Request {
  /**
   * @param {number} floor
   * @param {string} direction
   * @param {string} source
   */
  constructor(floor, direction, source) {
    this.floor = floor;
    this.direction = direction;
    this.source = source;
  }

  static external(floor, direction) {
    return new Request(floor, direction, 'EXTERNAL');
  }

  static internal(fromFloor, destinationFloor) {
    return new Request(destinationFloor, inferDirection(fromFloor, destinationFloor), 'INTERNAL');
  }
}
