/**
 * Pure layout: wrap page text for the terminal (no system state).
 */
export class PageLayout {
  /**
   * @param {import('./Book.js').Book} book
   * @param {number} pageIndex 0-based
   * @param {{ width?: number }} opts
   * @returns {string[]}
   */
  static formatPageLines(book, pageIndex, opts = {}) {
    const width = opts.width ?? 72;
    const text = book.getPage(pageIndex);
    if (text == null) return ['(invalid page)'];
    const lines = [];
    for (const raw of text.split('\n')) {
      lines.push(...PageLayout._wrapLine(raw, width));
    }
    return lines;
  }

  static _wrapLine(line, width) {
    if (!line.length) return [''];
    const out = [];
    let i = 0;
    while (i < line.length) {
      out.push(line.slice(i, i + width));
      i += width;
    }
    return out;
  }
}
