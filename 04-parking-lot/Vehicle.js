import { VehicleKind } from './VehicleKind.js';

/** Base vehicle (reference: AbstractVehicle). */
export class Vehicle {
  /**
   * @param {string} number - license / vehicle id
   * @param {import('./VehicleKind.js').VehicleKind} kind
   */
  constructor(number, kind) {
    this._number = number;
    this._kind = kind;
  }

  getNumber() {
    return this._number;
  }

  /** @returns {'Bike' | 'Car' | 'Truck'} */
  getType() {
    return this._kind;
  }
}

export class Car extends Vehicle {
  constructor(number) {
    super(number, VehicleKind.CAR);
  }
}

export class Bike extends Vehicle {
  constructor(number) {
    super(number, VehicleKind.BIKE);
  }
}

export class Truck extends Vehicle {
  constructor(number) {
    super(number, VehicleKind.TRUCK);
  }
}
