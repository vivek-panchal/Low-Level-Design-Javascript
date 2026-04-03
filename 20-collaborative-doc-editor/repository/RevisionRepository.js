import { Revision } from '../entities/Revision.js';

export class RevisionRepository {
  static #instance;

  static getInstance() {
    if (!RevisionRepository.#instance) RevisionRepository.#instance = new RevisionRepository();
    return RevisionRepository.#instance;
  }

  static resetInstance() {
    RevisionRepository.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Revision[]>} */
    this.byDoc = new Map();
  }

  append(docId, revision) {
    const list = this.byDoc.get(docId) ?? [];
    list.push(revision);
    this.byDoc.set(docId, list);
    return revision;
  }

  list(docId) {
    return [...(this.byDoc.get(docId) ?? [])];
  }

  getById(docId, revisionId) {
    return (this.byDoc.get(docId) ?? []).find((r) => r.id === revisionId) ?? null;
  }

  resetDoc(docId) {
    this.byDoc.delete(docId);
  }
}
