/**
 * Interview "database" sink: stores rows in memory (real DB would INSERT here).
 */
export class DatabaseAppender {
  constructor() {
    /** @type {{ formatted: string, level: number, at: string }[]} */
    this.rows = [];
  }

  /**
   * @param {string} formattedLine
   * @param {import('./LogMessage.js').LogMessage} msg
   */
  append(formattedLine, msg) {
    this.rows.push({
      formatted: formattedLine,
      level: msg.level,
      at: msg.timestamp.toISOString(),
    });
  }

  clear() {
    this.rows = [];
  }

  last(n = 10) {
    return this.rows.slice(-n);
  }
}
