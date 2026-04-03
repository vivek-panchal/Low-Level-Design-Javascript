import { OperationType } from '../enums/OperationType.js';

/**
 * Forward OT: O was defined on document state *before* A was applied.
 * Returns O' such that sequential server replay stays consistent (see LLD / OT primers).
 */
export class OtTransformer {
  /**
   * @param {object} O - pending op { type, pos, text?, len?, userId, baseSeq }
   * @param {object} A - already applied { type, pos, text?, len?, seq, userId }
   */
  static transform(O, A) {
    if (O.type === OperationType.INSERT && A.type === OperationType.INSERT) {
      return OtTransformer.#transformInsertInsert(O, A);
    }
    if (O.type === OperationType.INSERT && A.type === OperationType.DELETE) {
      return OtTransformer.#transformInsertDelete(O, A);
    }
    if (O.type === OperationType.DELETE && A.type === OperationType.INSERT) {
      return OtTransformer.#transformDeleteInsert(O, A);
    }
    if (O.type === OperationType.DELETE && A.type === OperationType.DELETE) {
      return OtTransformer.#transformDeleteDelete(O, A);
    }
    throw new Error(`Unknown op pair: ${O.type} vs ${A.type}`);
  }

  static #cmpTie(A, O) {
    if (A.seq !== O.baseSeq) return A.seq - O.baseSeq;
    return String(A.userId).localeCompare(String(O.userId));
  }

  static #transformInsertInsert(O, A) {
    if (A.pos < O.pos) return { ...O, pos: O.pos + A.text.length };
    if (A.pos > O.pos) return { ...O };
    return OtTransformer.#cmpTie(A, O) < 0
      ? { ...O, pos: O.pos + A.text.length }
      : { ...O };
  }

  static #transformInsertDelete(O, A) {
    const a0 = A.pos;
    const a1 = A.pos + A.len;
    const p = O.pos;
    if (p <= a0) return { ...O };
    if (p >= a1) return { ...O, pos: p - A.len };
    return { ...O, pos: a0 };
  }

  static #transformDeleteInsert(O, A) {
    const p = A.pos;
    const o0 = O.pos;
    const o1 = O.pos + O.len;
    if (p <= o0) return { ...O, pos: o0 + A.text.length };
    if (p >= o1) return { ...O };
    return { ...O, pos: o0, len: O.len + A.text.length };
  }

  static #mapIndex(p, a0, a1, al) {
    if (p < a0) return p;
    if (p >= a1) return p - al;
    return a0;
  }

  static #transformDeleteDelete(O, A) {
    const a0 = A.pos;
    const al = A.len;
    const a1 = a0 + al;
    const o0 = O.pos;
    const o1 = O.pos + O.len;
    const n0 = OtTransformer.#mapIndex(o0, a0, a1, al);
    const n1 = OtTransformer.#mapIndex(o1, a0, a1, al);
    const newLen = n1 - n0;
    if (newLen <= 0) return { ...O, pos: n0, len: 0 };
    return { ...O, pos: n0, len: newLen };
  }
}
