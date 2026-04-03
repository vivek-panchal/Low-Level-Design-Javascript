import { Document } from '../entities/Document.js';

export class DocumentRepository {
  static #instance;

  static getInstance() {
    if (!DocumentRepository.#instance) DocumentRepository.#instance = new DocumentRepository();
    return DocumentRepository.#instance;
  }

  static resetInstance() {
    DocumentRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Document>} */
    this.byId = new Map();
  }

  save(doc) {
    this.byId.set(doc.id, doc);
  }

  getById(id) {
    return this.byId.get(id) ?? null;
  }
}
