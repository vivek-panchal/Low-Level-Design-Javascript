import { DriverStatus } from '../enums/DriverStatus.js';

export class Driver {
  constructor(id, name, phone, plate) {
    this.id = id;
    this.name = name;
    this.phone = phone;
    this.plate = plate;
    this.status = DriverStatus.AVAILABLE;
    /** @type {import('./Location.js').Location | null} */
    this.location = null;
  }
}
