import { VehicleKind } from './VehicleKind.js';

/**
 * @typedef {{ Bike: import('./ParkingSpot.js').ParkingSpot[], Car: import('./ParkingSpot.js').ParkingSpot[], Truck: import('./ParkingSpot.js').ParkingSpot[] }} AvailabilityBuckets
 */

export class ParkingFloor {
  /**
   * @param {string} floorId
   */
  constructor(floorId) {
    this.floor = String(floorId);
    /** @type {import('./ParkingSpot.js').ParkingSpot[]} */
    this.spots = [];
  }

  /** @param {import('./ParkingSpot.js').ParkingSpot} spot */
  addSpot(spot) {
    this.spots.push(spot);
  }

  /** @returns {AvailabilityBuckets} */
  reportAvailability() {
    const carWiseSpots = {
      [VehicleKind.BIKE]: [],
      [VehicleKind.CAR]: [],
      [VehicleKind.TRUCK]: [],
    };
    for (const spot of this.spots) {
      if (spot.isAvailable) {
        carWiseSpots[spot.getSpotType()].push(spot);
      }
    }
    return carWiseSpots;
  }

  /** @param {import('./Vehicle.js').Vehicle} vehicle */
  findAvailableSpot(vehicle) {
    for (const spot of this.spots) {
      if (spot.canFit(vehicle) && spot.isAvailable) {
        return spot;
      }
    }
    return null;
  }
}
