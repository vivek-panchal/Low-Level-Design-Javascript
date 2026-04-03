export class UserRepository {
  static #instance;

  static getInstance() {
    if (!UserRepository.#instance) {
      UserRepository.#instance = new UserRepository();
    }
    return UserRepository.#instance;
  }

  static resetInstance() {
    UserRepository.#instance = undefined;
  }

  constructor() {
    this.byId = new Map();
    this.byEmail = new Map();
  }

  save(user) {
    this.byId.set(user.id, user);
    this.byEmail.set(user.email, user.id);
  }

  getById(userId) {
    return this.byId.get(userId) || null;
  }

  getByEmail(email) {
    const id = this.byEmail.get(email);
    return id ? this.getById(id) : null;
  }

  list() {
    return [...this.byId.values()];
  }
}

