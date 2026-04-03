import { Document } from './entities/Document.js';
import { Revision } from './entities/Revision.js';
import { PermissionRole } from './enums/PermissionRole.js';
import { OperationType } from './enums/OperationType.js';
import { DocumentRepository } from './repository/DocumentRepository.js';
import { RevisionRepository } from './repository/RevisionRepository.js';
import { CollaborationEngine } from './collaboration/CollaborationEngine.js';
import { PresenceService } from './presence/PresenceService.js';
import { CollaborationBroadcaster } from './realtime/CollaborationBroadcaster.js';

export class CollaborativeDocService {
  static #instance;

  static getInstance() {
    if (!CollaborativeDocService.#instance) CollaborativeDocService.#instance = new CollaborativeDocService();
    return CollaborativeDocService.#instance;
  }

  static resetInstance() {
    CollaborativeDocService.#instance = undefined;
    DocumentRepository.resetInstance();
    RevisionRepository.resetInstance();
  }

  constructor() {
    this.docRepo = DocumentRepository.getInstance();
    this.revisionRepo = RevisionRepository.getInstance();
    this.engine = new CollaborationEngine();
    this.presence = new PresenceService();
    this.broadcaster = new CollaborationBroadcaster();
    this.sequence = 1;
    this.idGenerator = (prefix) => `${prefix}_${this.sequence++}`;
  }

  createDocument(ownerId, title, initialContent = '') {
    if (!ownerId || !title) throw new Error('ownerId and title are required');
    const id = this.idGenerator('doc');
    const doc = new Document(id, title, ownerId, '');
    this.docRepo.save(doc);
    if (initialContent.length > 0) {
      const op = { type: OperationType.INSERT, pos: 0, text: initialContent };
      const r = this.engine.commit(id, ownerId, op, 0, '');
      doc.content = r.content;
      doc.headSeq = r.seq;
    }
    return doc;
  }

  grantAccess(documentId, granterId, userId, role) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, granterId, PermissionRole.OWNER);
    if (!Object.values(PermissionRole).includes(role)) throw new Error('Invalid role');
    if (userId === doc.ownerId && role !== PermissionRole.OWNER) {
      throw new Error('Owner role is fixed');
    }
    doc.grant(userId, role);
    return doc;
  }

  revokeAccess(documentId, granterId, userId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, granterId, PermissionRole.OWNER);
    doc.revoke(userId);
    return doc;
  }

  submitOperation(documentId, userId, baseSeq, op) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.EDITOR);

    if (op.type === OperationType.INSERT) {
      if (typeof op.text !== 'string') throw new Error('INSERT requires text string');
      if (op.pos == null || op.pos < 0) throw new Error('INSERT requires non-negative pos');
    } else if (op.type === OperationType.DELETE) {
      if (op.pos == null || op.pos < 0) throw new Error('DELETE requires non-negative pos');
      if (op.len == null || op.len < 0) throw new Error('DELETE requires non-negative len');
    } else {
      throw new Error('Unknown operation type');
    }

    const result = this.engine.commit(documentId, userId, op, baseSeq, doc.content);
    if (!result.noop) {
      doc.content = result.content;
      doc.headSeq = result.seq;
      this.broadcaster.publish(documentId, {
        type: 'operation',
        seq: result.seq,
        userId,
        op: result.op,
        content: doc.content
      });
    }

    return { seq: doc.headSeq, content: doc.content, applied: !result.noop };
  }

  getDocument(documentId, userId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.VIEWER);
    return {
      id: doc.id,
      title: doc.title,
      ownerId: doc.ownerId,
      content: doc.content,
      headSeq: doc.headSeq,
      role: doc.getRole(userId)
    };
  }

  recordRevision(documentId, userId, label) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.EDITOR);
    const rev = new Revision(
      this.idGenerator('rev'),
      documentId,
      doc.headSeq,
      doc.content,
      label || `v${doc.headSeq}`
    );
    this.revisionRepo.append(documentId, rev);
    return rev;
  }

  listRevisions(documentId, userId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.VIEWER);
    return this.revisionRepo.list(documentId);
  }

  restoreRevision(documentId, userId, revisionId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.EDITOR);
    const rev = this.revisionRepo.getById(documentId, revisionId);
    if (!rev) throw new Error('Revision not found');
    doc.content = rev.content;
    doc.headSeq = rev.seq;
    this.engine.truncateToSeq(documentId, rev.seq);
    this.broadcaster.publish(documentId, {
      type: 'restore',
      revisionId: rev.id,
      seq: rev.seq,
      content: doc.content
    });
    return doc;
  }

  updatePresence(documentId, userId, anchor, head) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.VIEWER);
    return this.presence.updateCursor(documentId, userId, anchor, head);
  }

  getPresence(documentId, userId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.VIEWER);
    return this.presence.getPresence(documentId);
  }

  subscribe(documentId, listener) {
    return this.broadcaster.subscribe(documentId, listener);
  }

  getOperationLog(documentId, userId) {
    const doc = this.#mustDoc(documentId);
    this.#mustRole(doc, userId, PermissionRole.VIEWER);
    return this.engine.getLog(documentId);
  }

  #mustDoc(id) {
    const doc = this.docRepo.getById(id);
    if (!doc) throw new Error('Document not found');
    return doc;
  }

  #mustRole(doc, userId, minRole) {
    const r = doc.getRole(userId);
    if (!r) throw new Error('Forbidden');
    const order = { [PermissionRole.VIEWER]: 0, [PermissionRole.EDITOR]: 1, [PermissionRole.OWNER]: 2 };
    if (order[r] < order[minRole]) throw new Error('Forbidden');
  }
}
