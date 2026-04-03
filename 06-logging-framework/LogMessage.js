import { logLevelName } from './LogLevel.js';

/** One log event: level, text, timestamp. */
export class LogMessage {
  /**
   * @param {number} level ordinal from LogLevel
   * @param {string} message
   * @param {Date} [timestamp]
   */
  constructor(level, message, timestamp = new Date()) {
    this.level = level;
    this.message = message;
    this.timestamp = timestamp;
  }

  getLevelName() {
    return logLevelName(this.level);
  }
}
