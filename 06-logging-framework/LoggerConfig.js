import { LogLevel } from './LogLevel.js';
import { DefaultFormatter } from './LogFormatter.js';

/**
 * Min level + appenders + formatter (Strategy for output and format).
 */
export class LoggerConfig {
  constructor() {
    /** @type {number} */
    this.minLevel = LogLevel.DEBUG;
    /** @type {import('./LogFormatter.js').LogFormatter} */
    this.formatter = new DefaultFormatter();
    /** @type {{ append: (line: string, msg: import('./LogMessage.js').LogMessage) => void }[]} */
    this.appenders = [];
  }

  /**
   * @param {number} minLevel
   */
  setMinLevel(minLevel) {
    this.minLevel = minLevel;
  }

  /**
   * @param {import('./LogFormatter.js').LogFormatter} formatter
   */
  setFormatter(formatter) {
    this.formatter = formatter;
  }

  /**
   * @param {{ append: (line: string, msg?: import('./LogMessage.js').LogMessage) => void }} appender
   */
  addAppender(appender) {
    this.appenders.push(appender);
  }
}
