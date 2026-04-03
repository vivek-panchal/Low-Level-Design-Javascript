export class Notification {
  /**
   * @param {string} clientId
   * @param {import('../enums/Severity.js').Severity[keyof import('../enums/Severity.js').Severity]} severity
   * @param {string} message
   */
  constructor(clientId, severity, message) {
    this.clientId = clientId;
    this.severity = severity;
    this.message = message;
  }
}
