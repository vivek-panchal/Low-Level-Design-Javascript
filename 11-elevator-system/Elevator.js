import { IdleState } from './state/ElevatorStates.js';

export class Elevator {
  /**
   * @param {number} id
   * @param {{ minFloor?: number, maxFloor?: number, capacity?: number }} [opts]
   */
  constructor(id, opts = {}) {
    this._id = id;
    this._minFloor = opts.minFloor ?? 0;
    this._maxFloor = opts.maxFloor ?? 9;
    this._capacity = opts.capacity ?? 8;
    this._currentFloor = this._minFloor;
    this._state = new IdleState();
    /** @type {number[]} */
    this._upRequests = [];
    /** @type {number[]} */
    this._downRequests = [];
  }

  addRequest(request) {
    if (request.floor < this._minFloor || request.floor > this._maxFloor) return false;
    this._state.addRequest(this, request);
    return true;
  }

  step() {
    this._state.move(this);
  }

  getId() { return this._id; }
  getCurrentFloor() { return this._currentFloor; }
  setCurrentFloor(floor) { this._currentFloor = floor; }
  getDirection() { return this._state.getDirection(); }
  setState(state) { this._state = state; }
  getUpRequests() { return this._upRequests; }
  getDownRequests() { return this._downRequests; }

  getSnapshot() {
    return {
      id: this._id,
      floor: this._currentFloor,
      direction: this.getDirection(),
      upQueue: [...this._upRequests],
      downQueue: [...this._downRequests],
      capacity: this._capacity,
    };
  }
}
