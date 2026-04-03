export class Revision {
  /**
   * @param {string} id
   * @param {string} documentId
   * @param {number} seq  Operation sequence at snapshot time
   * @param {string} content
   * @param {string} label
   */
  constructor(id, documentId, seq, content, label) {
    this.id = id;
    this.documentId = documentId;
    this.seq = seq;
    this.content = content;
    this.label = label;
    this.createdAt = Date.now();
  }
}
