import fs from 'fs';
import path from 'path';

/**
 * Appends UTF-8 lines to a file (creates parent dirs if needed).
 */
export class FileAppender {
  /**
   * @param {string} filePath absolute or relative path
   */
  constructor(filePath) {
    this.filePath = path.resolve(filePath);
  }

  /**
   * @param {string} formattedLine
   * @param {import('./LogMessage.js').LogMessage} [_msg]
   */
  append(formattedLine, _msg) {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(this.filePath, formattedLine + '\n', 'utf8');
  }
}
