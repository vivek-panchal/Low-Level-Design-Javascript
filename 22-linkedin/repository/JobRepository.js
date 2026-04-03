export class JobRepository {
  static #instance;

  static getInstance() {
    if (!JobRepository.#instance) JobRepository.#instance = new JobRepository();
    return JobRepository.#instance;
  }

  static resetInstance() {
    JobRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, import('../entities/JobPosting.js').JobPosting>} */
    this.byId = new Map();
  }

  save(job) {
    this.byId.set(job.id, job);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }

  listAll() {
    return [...this.byId.values()];
  }
}
