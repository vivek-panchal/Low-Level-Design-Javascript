import { Passenger } from './entities/Passenger.js';
import { Driver } from './entities/Driver.js';
import { Ride } from './entities/Ride.js';
import { Location, distanceKm } from './entities/Location.js';
import { RideStatus } from './enums/RideStatus.js';
import { DriverStatus } from './enums/DriverStatus.js';
import { RideType } from './enums/RideType.js';

export class RideSharingService {
  static #instance;

  static getInstance() {
    if (!RideSharingService.#instance) RideSharingService.#instance = new RideSharingService();
    return RideSharingService.#instance;
  }

  static resetInstance() {
    RideSharingService.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Passenger>} */
    this.passengers = new Map();
    /** @type {Map<string, Driver>} */
    this.drivers = new Map();
    /** @type {Map<string, Ride>} */
    this.rides = new Map();
    this.notifications = [];
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerPassenger(name, phone) {
    const p = new Passenger(this.id('pax'), name, phone);
    this.passengers.set(p.id, p);
    return p;
  }

  registerDriver(name, phone, plate) {
    const d = new Driver(this.id('drv'), name, phone, plate);
    this.drivers.set(d.id, d);
    return d;
  }

  setPassengerLocation(passengerId, lat, lng) {
    const p = this.#pax(passengerId);
    p.location = new Location(lat, lng);
    return p;
  }

  setDriverLocation(driverId, lat, lng) {
    const d = this.#drv(driverId);
    d.location = new Location(lat, lng);
    return d;
  }

  requestRide(passengerId, plat, plng, dlat, dlng, rideType = RideType.REGULAR) {
    const p = this.#pax(passengerId);
    p.location = new Location(plat, plng);
    const ride = new Ride(this.id('ride'), p.id, new Location(plat, plng), new Location(dlat, dlng), rideType);
    this.rides.set(ride.id, ride);
    this.#notify(`Ride ${ride.id} requested by ${p.name}`);
    return ride;
  }

  /** Greedy nearest AVAILABLE driver to pickup */
  acceptRide(rideId, driverId) {
    const ride = this.rides.get(rideId);
    const driver = this.#drv(driverId);
    if (!ride || ride.status !== RideStatus.REQUESTED) throw new Error('Invalid ride');
    if (driver.status !== DriverStatus.AVAILABLE) throw new Error('Driver busy');
    ride.driverId = driver.id;
    ride.status = RideStatus.ACCEPTED;
    driver.status = DriverStatus.BUSY;
    ride.fare = this.calculateFare(ride);
    this.#notify(`Driver ${driver.name} accepted ${ride.id}`);
    return ride;
  }

  findNearestDriverForRide(rideId) {
    const ride = this.rides.get(rideId);
    if (!ride) throw new Error('Ride not found');
    let best = null;
    let bestD = Infinity;
    for (const d of this.drivers.values()) {
      if (d.status !== DriverStatus.AVAILABLE || !d.location) continue;
      const dist = distanceKm(d.location, ride.pickup);
      if (dist < bestD) {
        bestD = dist;
        best = d;
      }
    }
    return best ? { driver: best, distanceKm: bestD } : null;
  }

  calculateFare(ride) {
    const km = distanceKm(ride.pickup, ride.destination);
    const base = ride.type === RideType.PREMIUM ? 5 : 2;
    const perKm = ride.type === RideType.PREMIUM ? 2.5 : 1.2;
    return Math.round((base + km * perKm) * 100) / 100;
  }

  startRide(rideId) {
    const r = this.#ride(rideId);
    if (r.status !== RideStatus.ACCEPTED) throw new Error('Cannot start');
    r.status = RideStatus.IN_PROGRESS;
    return r;
  }

  completeRide(rideId, paymentMeta) {
    const r = this.#ride(rideId);
    if (r.status !== RideStatus.IN_PROGRESS) throw new Error('Cannot complete');
    if (!paymentMeta?.ok) throw new Error('Payment failed');
    r.status = RideStatus.COMPLETED;
    r.paymentRef = paymentMeta.ref ?? `pay_${Date.now()}`;
    const d = this.drivers.get(r.driverId);
    if (d) d.status = DriverStatus.AVAILABLE;
    this.#notify(`Ride ${rideId} completed fare=${r.fare}`);
    return r;
  }

  cancelRide(rideId) {
    const r = this.#ride(rideId);
    if (r.status === RideStatus.COMPLETED) throw new Error('Already done');
    if (r.status === RideStatus.CANCELLED) throw new Error('Already cancelled');
    r.status = RideStatus.CANCELLED;
    const d = this.drivers.get(r.driverId);
    if (d) d.status = DriverStatus.AVAILABLE;
    this.#notify(`Ride ${rideId} cancelled`);
    return r;
  }

  getNotifications() {
    return [...this.notifications];
  }

  #notify(msg) {
    this.notifications.push({ t: Date.now(), msg });
  }

  #pax(id) {
    const x = this.passengers.get(id);
    if (!x) throw new Error('Passenger not found');
    return x;
  }

  #drv(id) {
    const x = this.drivers.get(id);
    if (!x) throw new Error('Driver not found');
    return x;
  }

  #ride(id) {
    const x = this.rides.get(id);
    if (!x) throw new Error('Ride not found');
    return x;
  }
}
