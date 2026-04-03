import { CarStatus } from '../enums/CarStatus.js';

export class Car {
  constructor(id, make, model, year, licensePlate, type, pricePerDay) {
    this.id = id;
    this.make = make;
    this.model = model;
    this.year = year;
    this.licensePlate = licensePlate;
    this.type = type;
    this.pricePerDay = pricePerDay;
    this.status = CarStatus.AVAILABLE;
  }
}
