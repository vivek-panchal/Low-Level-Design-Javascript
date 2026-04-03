export class CarRepository {
  static #instance;

  static getInstance() {
    if (!CarRepository.#instance) CarRepository.#instance = new CarRepository();
    return CarRepository.#instance;
  }

  static resetInstance() {
    CarRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/Car.js').Car>} */
    this.byId = new Map();
  }

  save(car) {
    this.byId.set(car.id, car);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  listAll() {
    return [...this.byId.values()];
  }
}
