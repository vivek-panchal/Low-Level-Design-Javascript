/**
 * Writes formatted lines to stdout (LogAppender contract).
 */
export class ConsoleAppender {
  /** @param {string} formattedLine @param {import('./LogMessage.js').LogMessage} _msg */
  append(formattedLine, _msg) {
    console.log(formattedLine);
  }
}
