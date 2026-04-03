import { UserRole } from '../enums/UserRole.js';

export class Passenger {
  constructor(id, name, email, phone) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.role = UserRole.PASSENGER;
    this.baggageKg = 0;
  }
}
