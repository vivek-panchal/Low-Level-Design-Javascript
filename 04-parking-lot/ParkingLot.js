import { ParkingFloor } from './ParkingFloor.js';

/**
 * Singleton facade (reference: ParkingLot.ts).
 * Fixes missing registration: we store plate -> { spot, floor } on successful park.
 */
export class ParkingLot {
  static #instance = /** @type {ParkingLot | null} */ (null);

  /**
   * @param {string} [name]
   * @param {{ hourlyRateCents?: number }} [opts] — applied only on first create (after reset).
   * Note: if an instance already exists, `name` / `opts` are ignored until `resetInstance()`.
   */
  static getInstance(name = 'Default', opts = {}) {
    if (!ParkingLot.#instance) {
      ParkingLot.#instance = new ParkingLot(name, opts);
    }
    return ParkingLot.#instance;
  }

  static resetInstance() {
    ParkingLot.#instance = null;
  }

  /**
   * @param {string} name
   * @param {{ hourlyRateCents?: number }} [opts]
   */
  constructor(name, opts = {}) {
    this.name = name;
    /** @type {ParkingFloor[]} */
    this._floors = [];
    /** @type {Record<string, { spot: import('./ParkingSpot.js').ParkingSpot, floor: string, entryMs: number }>} */
    this._carSpotMap = {};
    this._hourlyRateCents = opts.hourlyRateCents ?? 0;
  }

  /** @param {ParkingFloor} floor */
  addFloor(floor) {
    this._floors.push(floor);
  }

  getFloors() {
    return this._floors;
  }

  /** @returns {{ ok: true, spotName: string, floor: string } | { ok: false, reason: string }} */
  parkCar(vehicle) {
    const plate = vehicle.getNumber();
    if (this._carSpotMap[plate]) {
      return { ok: false, reason: 'Vehicle already parked.' };
    }

    for (const fl of this._floors) {
      const spot = fl.findAvailableSpot(vehicle);
      if (spot) {
        try {
          spot.parkCar(vehicle);
        } catch (e) {
          return { ok: false, reason: e instanceof Error ? e.message : String(e) };
        }
        this._carSpotMap[plate] = {
          spot,
          floor: fl.floor,
          entryMs: Date.now(),
        };
        return { ok: true, spotName: spot.spotName, floor: fl.floor };
      }
    }
    return { ok: false, reason: 'No compatible free spot.' };
  }

  /**
   * @param {string} plate
   * @returns {{ ok: true, feeCents?: number } | { ok: false, reason: string }}
   */
  unparkCar(plate) {
    const entry = this._carSpotMap[plate];
    if (!entry) {
      return { ok: false, reason: `${plate} is not parked.` };
    }
    entry.spot.unparkCar();
    delete this._carSpotMap[plate];

    let feeCents;
    if (this._hourlyRateCents > 0) {
      const ms = Date.now() - entry.entryMs;
      const hours = Math.max(1, Math.ceil(ms / (1000 * 60 * 60)));
      feeCents = hours * this._hourlyRateCents;
    }
    return { ok: true, feeCents };
  }

  spotAvailability() {
    console.log(`\n=== ${this.name} — availability ===`);
    for (const fl of this._floors) {
      const av = fl.reportAvailability();
      const b = av.Bike.length;
      const c = av.Car.length;
      const t = av.Truck.length;
      console.log(`  Floor ${fl.floor}: free — Bike: ${b}  Car: ${c}  Truck: ${t}`);
    }
  }

  /** @returns {Array<{ plate: string, kind: string, spotName: string, floor: string }>} */
  listParked() {
    return Object.entries(this._carSpotMap).map(([plate, v]) => ({
      plate,
      kind: v.spot.getSpotType(),
      spotName: v.spot.spotName,
      floor: v.floor,
    }));
  }

  getHourlyRateCents() {
    return this._hourlyRateCents;
  }
}
