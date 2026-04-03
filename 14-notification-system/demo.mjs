import { Severity } from './enums/Severity.js';
import { emailChannel } from './channels/emailChannel.js';
import { smsChannel } from './channels/smsChannel.js';
import { phoneChannel } from './channels/phoneChannel.js';
import { DeliveryStrategy } from './DeliveryStrategy.js';
import { SubscriptionPreference } from './SubscriptionPreference.js';
import { SubscriptionRegistry } from './SubscriptionRegistry.js';
import { NotificationService } from './NotificationService.js';
import { Notification } from './entities/Notification.js';
import { Subscriber } from './entities/Subscriber.js';

/**
 * Same shape as the Substack example: one subscriber, two clients, different severity → channel sets.
 * @see https://programmingappliedai.substack.com/p/lld-design-notification-system
 */
const registry = new SubscriptionRegistry();
const subscriber2 = new Subscriber('sub2', 'Subscriber 2', {
  email: 'sub2@mail.com',
  phone: '+1-555-0202',
});

const amazonStrategies = new Map([
  [Severity.HIGH, new DeliveryStrategy([phoneChannel, smsChannel, emailChannel])],
  [Severity.MEDIUM, new DeliveryStrategy([smsChannel, emailChannel])],
  [Severity.LOW, new DeliveryStrategy([emailChannel])],
]);
registry.addSubscription(new SubscriptionPreference('amazon', subscriber2, amazonStrategies));

const awsStrategies = new Map([
  [Severity.HIGH, new DeliveryStrategy([phoneChannel, emailChannel])],
  [Severity.MEDIUM, new DeliveryStrategy([emailChannel])],
  [Severity.LOW, new DeliveryStrategy([smsChannel])],
]);
registry.addSubscription(new SubscriptionPreference('aws', subscriber2, awsStrategies));

const service = new NotificationService(registry);

console.log('--- Publish HIGH to Amazon (phone + SMS + email) ---\n');
service.publish(new Notification('amazon', Severity.HIGH, 'Order delayed — action required'));

console.log('\n--- Publish LOW to AWS (SMS only per config) ---\n');
service.publish(new Notification('aws', Severity.LOW, 'Cost anomaly (minor)'));

console.log('\n--- Publish MEDIUM to Amazon (SMS + email) ---\n');
service.publish(new Notification('amazon', Severity.MEDIUM, 'Shipment out for delivery'));
