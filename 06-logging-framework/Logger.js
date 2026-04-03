import { LogMessage } from './LogMessage.js';
import { LoggerConfig } from './LoggerConfig.js';
import { LogLevel } from './LogLevel.js';

/**
 * Singleton entry point: log(level, msg) + level helpers; respects LoggerConfig.
 * @see https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/logging-framework.md
 */
export class Logger {
  constructor() {
    /** @type {LoggerConfig} */
    this._config = new LoggerConfig();
  }

  /** @param {LoggerConfig} config */
  setConfig(config) {
    this._config = config;
  }

  getConfig() {
    return this._config;
  }

  /**
   * @param {number} level
   * @param {string} message
   */
  log(level, message) {
    if (level < this._config.minLevel) return;
    const msg = new LogMessage(level, message);
    const line = this._config.formatter.format(msg);
    for (const app of this._config.appenders) {
      app.append(line, msg);
    }
  }

  /** @param {string} message */
  debug(message) {
    this.log(LogLevel.DEBUG, message);
  }

  info(message) {
    this.log(LogLevel.INFO, message);
  }

  warn(message) {
    this.log(LogLevel.WARN, message);
  }

  error(message) {
    this.log(LogLevel.ERROR, message);
  }

  fatal(message) {
    this.log(LogLevel.FATAL, message);
  }
}
