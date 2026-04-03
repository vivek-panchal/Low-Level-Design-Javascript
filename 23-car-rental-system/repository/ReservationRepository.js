import { ReservationStatus } from '../enums/ReservationStatus.js';

export class ReservationRepository {
  static #instance;

  static getInstance() {
    if (!ReservationRepository.#instance) ReservationRepository.#instance = new ReservationRepository();
    return ReservationRepository.#instance;
  }

  static resetInstance() {
    ReservationRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/Reservation.js').Reservation>} */
    this.byId = new Map();
  }

  save(r) {
    this.byId.set(r.id, r);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  listByCar(carId) {
    return [...this.byId.values()].filter((r) => r.carId === carId);
  }

  listActiveForCar(carId) {
    return this.listByCar(carId).filter((r) => r.status === ReservationStatus.ACTIVE);
  }

  listByCustomer(customerId) {
    return [...this.byId.values()].filter((r) => r.customerId === customerId);
  }
}
