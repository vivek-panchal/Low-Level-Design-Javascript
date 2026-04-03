import { OperationType } from '../enums/OperationType.js';
import { OtTransformer } from './OtTransformer.js';

function applyOp(content, op) {
  if (op.type === OperationType.INSERT) {
    const p = Math.max(0, Math.min(op.pos, content.length));
    return content.slice(0, p) + op.text + content.slice(p);
  }
  if (op.type === OperationType.DELETE) {
    const p = Math.max(0, Math.min(op.pos, content.length));
    const len = Math.max(0, Math.min(op.len, content.length - p));
    return content.slice(0, p) + content.slice(p + len);
  }
  throw new Error(`Unknown op type: ${op.type}`);
}

export class CollaborationEngine {
  constructor() {
    /** @type {Map<string, Array<{ seq: number, userId: string, op: object }>>} */
    this.logs = new Map();
  }

  resetDocument(docId) {
    this.logs.delete(docId);
  }

  /** Keep applied ops with seq <= maxSeq (used when restoring a revision). */
  truncateToSeq(docId, maxSeq) {
    const log = this.logs.get(docId) ?? [];
    const next = log.filter((e) => e.seq <= maxSeq);
    this.logs.set(docId, next);
  }

  getLog(docId) {
    return this.logs.get(docId) ?? [];
  }

  /**
   * Transform client op against all server ops with seq > baseSeq, then apply to content.
   * @returns {{ seq: number, op: object, content: string }}
   */
  commit(docId, userId, rawOp, baseSeq, currentContent) {
    const log = this.logs.get(docId) ?? [];
    if (baseSeq > log.length) throw new Error('Stale or invalid baseSeq (ahead of server)');
    let O = { ...rawOp, userId, baseSeq };
    for (const entry of log) {
      if (entry.seq <= baseSeq) continue;
      O = OtTransformer.transform(O, { ...entry.op, seq: entry.seq, userId: entry.userId });
    }
    if (O.type === OperationType.DELETE && O.len === 0) {
      const headSeq = log.length ? log[log.length - 1].seq : 0;
      return { seq: headSeq, op: O, content: currentContent, noop: true };
    }
    const newSeq = log.length ? log[log.length - 1].seq + 1 : 1;
    const applied = { seq: newSeq, userId, op: stripForLog(O) };
    const nextContent = applyOp(currentContent, O);
    const nextLog = [...log, applied];
    this.logs.set(docId, nextLog);
    return { seq: newSeq, op: applied.op, content: nextContent, noop: false };
  }
}

function stripForLog(O) {
  const { type, pos, text, len, userId } = O;
  if (type === OperationType.INSERT) return { type, pos, text, userId };
  return { type, pos, len, userId };
}
