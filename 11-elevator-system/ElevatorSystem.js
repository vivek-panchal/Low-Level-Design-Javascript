import { Elevator } from './Elevator.js';
import { NearestElevatorStrategy } from './NearestElevatorStrategy.js';
import { Request } from './Request.js';

export class ElevatorSystem {
  static _instance = null;

  /**
   * @param {{ numElevators?: number, minFloor?: number, maxFloor?: number, capacity?: number }} [opts]
   */
  constructor(opts = {}) {
    this._numElevators = opts.numElevators ?? 3;
    this._minFloor = opts.minFloor ?? 0;
    this._maxFloor = opts.maxFloor ?? 9;
    this._strategy = new NearestElevatorStrategy();
    /** @type {Map<number, Elevator>} */
    this._elevators = new Map();
    for (let i = 1; i <= this._numElevators; i += 1) {
      this._elevators.set(i, new Elevator(i, opts));
    }
  }

  static getInstance(opts) {
    if (!ElevatorSystem._instance) ElevatorSystem._instance = new ElevatorSystem(opts);
    return ElevatorSystem._instance;
  }

  static resetInstance() {
    ElevatorSystem._instance = null;
  }

  requestElevator(floor, direction) {
    const request = Request.external(floor, direction);
    const selected = this._strategy.selectElevator([...this._elevators.values()], request);
    if (!selected) return null;
    selected.addRequest(request);
    return selected.getId();
  }

  selectFloor(elevatorId, destinationFloor) {
    const e = this._elevators.get(elevatorId);
    if (!e) throw new Error('Invalid elevator id');
    const req = Request.internal(e.getCurrentFloor(), destinationFloor);
    return e.addRequest(req);
  }

  step() {
    for (const e of this._elevators.values()) e.step();
  }

  getElevator(id) {
    return this._elevators.get(id) ?? null;
  }

  listSnapshots() {
    return [...this._elevators.values()].map((e) => e.getSnapshot());
  }
}
