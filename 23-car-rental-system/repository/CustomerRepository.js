export class CustomerRepository {
  static #instance;

  static getInstance() {
    if (!CustomerRepository.#instance) CustomerRepository.#instance = new CustomerRepository();
    return CustomerRepository.#instance;
  }

  static resetInstance() {
    CustomerRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/Customer.js').Customer>} */
    this.byId = new Map();
  }

  save(c) {
    this.byId.set(c.id, c);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }
}
