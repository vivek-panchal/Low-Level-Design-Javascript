import { RideStatus } from '../enums/RideStatus.js';
import { RideType } from '../enums/RideType.js';

export class Ride {
  constructor(id, passengerId, pickup, dest, type = RideType.REGULAR) {
    this.id = id;
    this.passengerId = passengerId;
    this.pickup = pickup;
    this.destination = dest;
    this.type = type;
    this.driverId = null;
    this.status = RideStatus.REQUESTED;
    this.fare = 0;
    this.paymentRef = null;
  }
}
