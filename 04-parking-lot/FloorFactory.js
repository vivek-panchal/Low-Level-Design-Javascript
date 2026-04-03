import { VehicleKind } from './VehicleKind.js';
import { ParkingSpot } from './ParkingSpot.js';
import { ParkingFloor } from './ParkingFloor.js';

/**
 * Build a floor with typed spots (Bike / Car / Truck counts).
 * @param {string | number} floorId
 * @param {{ bike?: number, car?: number, truck?: number }} counts
 */
export function createFloor(floorId, counts) {
  const floor = new ParkingFloor(String(floorId));
  let b = 0;
  let c = 0;
  let t = 0;
  const fid = String(floorId);
  const nBike = counts.bike ?? 0;
  const nCar = counts.car ?? 0;
  const nTruck = counts.truck ?? 0;
  for (let i = 0; i < nBike; i++) {
    b += 1;
    floor.addSpot(new ParkingSpot(`F${fid}-B${b}`, VehicleKind.BIKE));
  }
  for (let i = 0; i < nCar; i++) {
    c += 1;
    floor.addSpot(new ParkingSpot(`F${fid}-C${c}`, VehicleKind.CAR));
  }
  for (let i = 0; i < nTruck; i++) {
    t += 1;
    floor.addSpot(new ParkingSpot(`F${fid}-T${t}`, VehicleKind.TRUCK));
  }
  return floor;
}
