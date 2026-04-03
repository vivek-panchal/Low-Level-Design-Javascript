import { Direction } from './Direction.js';

export class NearestElevatorStrategy {
  /**
   * @param {import('./Elevator.js').Elevator[]} elevators
   * @param {import('./Request.js').Request} request
   */
  selectElevator(elevators, request) {
    if (!elevators.length) return null;
    let best = elevators[0];
    let bestScore = Number.POSITIVE_INFINITY;

    for (const e of elevators) {
      const distance = Math.abs(e.getCurrentFloor() - request.floor);
      const dir = e.getDirection();
      const toward =
        dir === Direction.IDLE ||
        (dir === Direction.UP && e.getCurrentFloor() <= request.floor) ||
        (dir === Direction.DOWN && e.getCurrentFloor() >= request.floor);
      const score = distance + (toward ? 0 : 3);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }
}
