export class UserRepository {
  static #instance;

  static getInstance() {
    if (!UserRepository.#instance) UserRepository.#instance = new UserRepository();
    return UserRepository.#instance;
  }

  static resetInstance() {
    UserRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/User.js').User>} */
    this.byId = new Map();
    /** @type {Map<string, string>} email -> userId */
    this.byEmail = new Map();
  }

  save(user) {
    this.byId.set(user.id, user);
    this.byEmail.set(user.email.toLowerCase(), user.id);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  getByEmail(email) {
    const id = this.byEmail.get(email.toLowerCase());
    return id ? this.byId.get(id) ?? null : null;
  }

  listAll() {
    return [...this.byId.values()];
  }
}
