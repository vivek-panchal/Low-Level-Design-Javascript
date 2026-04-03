import { Bike, Car, Truck } from './Vehicle.js';

/**
 * Optional factory (mentioned in awesome-low-level-design readme).
 * @param {'bike'|'car'|'truck'} kind
 * @param {string} plate
 */
export function createVehicle(kind, plate) {
  const k = kind.toLowerCase();
  if (k === 'bike' || k === 'b' || k === '2w' || k === 'motorcycle') return new Bike(plate);
  if (k === 'car' || k === 'c') return new Car(plate);
  if (k === 'truck' || k === 't') return new Truck(plate);
  throw new Error(`Unknown vehicle kind: ${kind}`);
}
