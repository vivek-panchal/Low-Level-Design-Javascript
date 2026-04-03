/**
 * Per subscriber + per client: map severity → composite channel strategy.
 */
export class SubscriptionPreference {
  /**
   * @param {string} clientId
   * @param {import('./entities/Subscriber.js').Subscriber} subscriber
   * @param {Map<import('./enums/Severity.js').Severity[keyof import('./enums/Severity.js').Severity], import('./DeliveryStrategy.js').DeliveryStrategy>} severityStrategies
   */
  constructor(clientId, subscriber, severityStrategies) {
    this.clientId = clientId;
    this.subscriber = subscriber;
    this.severityStrategies = severityStrategies;
  }

  /**
   * @param {import('./enums/Severity.js').Severity[keyof import('./enums/Severity.js').Severity]} severity
   */
  getStrategy(severity) {
    return this.severityStrategies.get(severity);
  }
}
