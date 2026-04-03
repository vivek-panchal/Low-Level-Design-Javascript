import readline from 'readline';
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

function buildDemoService() {
  const registry = new SubscriptionRegistry();
  const alice = new Subscriber('u1', 'Alice', { email: 'alice@example.com', phone: '+1-555-0101' });

  const amazonStrategies = new Map([
    [Severity.HIGH, new DeliveryStrategy([phoneChannel, smsChannel, emailChannel])],
    [Severity.MEDIUM, new DeliveryStrategy([smsChannel, emailChannel])],
    [Severity.LOW, new DeliveryStrategy([emailChannel])],
  ]);
  registry.addSubscription(new SubscriptionPreference('amazon', alice, amazonStrategies));

  const awsStrategies = new Map([
    [Severity.HIGH, new DeliveryStrategy([phoneChannel, emailChannel])],
    [Severity.MEDIUM, new DeliveryStrategy([emailChannel])],
    [Severity.LOW, new DeliveryStrategy([smsChannel])],
  ]);
  registry.addSubscription(new SubscriptionPreference('aws', alice, awsStrategies));

  return new NotificationService(registry);
}

function printHelp() {
  console.log(`
Commands:
  publish <clientId> <HIGH|MEDIUM|LOW> <message...>   Fan out to subscribers for that client
  h                    Help
  q                    Quit

Seeded clients: amazon, aws (see demo.mjs for strategy maps).
`);
}

async function main() {
  const service = buildDemoService();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Notification service (LLD). Type h for help.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const p = trimmed.split(/\s+/).filter(Boolean);
      const cmd = p[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') break;
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
      } else if (cmd === 'publish') {
        if (p.length < 4) {
          console.log('Usage: publish <clientId> <HIGH|MEDIUM|LOW> <message...>\n');
        } else {
          const clientId = p[1];
          const sevRaw = p[2].toUpperCase();
          const message = p.slice(3).join(' ');
          const severity = Severity[sevRaw];
          if (!severity) {
            console.log('Severity must be HIGH, MEDIUM, or LOW.\n');
          } else {
            console.log('');
            service.publish(new Notification(clientId, severity, message));
            console.log('');
          }
        }
      } else {
        console.log('Unknown command. Type h for help.\n');
      }
      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();
