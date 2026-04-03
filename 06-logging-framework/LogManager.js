import { Logger } from './Logger.js';
import { LoggerConfig } from './LoggerConfig.js';
import { LogLevel } from './LogLevel.js';
import { ConsoleAppender } from './ConsoleAppender.js';

/**
 * Singleton factory + default wiring (console appender, DEBUG min level).
 */
export class LogManager {
  static _logger = null;

  static getLogger() {
    if (!LogManager._logger) {
      const logger = new Logger();
      const cfg = new LoggerConfig();
      cfg.minLevel = LogLevel.DEBUG;
      cfg.addAppender(new ConsoleAppender());
      logger.setConfig(cfg);
      LogManager._logger = logger;
    }
    return LogManager._logger;
  }

  /** Reset singleton (tests / CLI `reset`). */
  static reset() {
    LogManager._logger = null;
  }
}
