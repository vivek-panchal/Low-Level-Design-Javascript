/**
 * One spot = one vehicle type only (reference: Spot.ts).
 */
export class ParkingSpot {
  /**
   * @param {string} spotName
   * @param {'Bike' | 'Car' | 'Truck'} type
   */
  constructor(spotName, type) {
    this.spotName = spotName;
    this._type = type;
    /** @type {import('./Vehicle.js').Vehicle | null} */
    this._parked = null;
  }

  get isAvailable() {
    return this._parked === null;
  }

  getSpotType() {
    return this._type;
  }

  /** @param {import('./Vehicle.js').Vehicle} vehicle */
  canFit(vehicle) {
    return vehicle.getType() === this._type;
  }

  /** @param {import('./Vehicle.js').Vehicle} vehicle */
  parkCar(vehicle) {
    if (!this.isAvailable) {
      throw new Error('Spot already occupied.');
    }
    if (!this.canFit(vehicle)) {
      throw new Error(`${vehicle.getNumber()} can't fit in this spot (${this._type} only).`);
    }
    this._parked = vehicle;
  }

  unparkCar() {
    this._parked = null;
  }

  getVehicle() {
    return this._parked;
  }
}
