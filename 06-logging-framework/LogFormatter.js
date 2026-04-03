import { LogMessage } from './LogMessage.js';

/**
 * Strategy: turn a LogMessage into a string (custom formats = new class).
 * @typedef {{ format: (msg: LogMessage) => string }} LogFormatter
 */

/** @implements {LogFormatter} */
export class DefaultFormatter {
  /**
   * @param {LogMessage} msg
   */
  format(msg) {
    const ts = msg.timestamp.toISOString();
    return `[${ts}] [${msg.getLevelName()}] ${msg.message}`;
  }
}
