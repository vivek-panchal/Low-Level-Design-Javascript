/**
 * Short timed demo — same config as TypeScript TrafficSignalSystemDemo (compressed time).
 */
import { Direction } from './Direction.js';
import { TrafficLight } from './TrafficLight.js';
import { Intersection } from './Intersection.js';

/** @type {Map<string, Map<string, number>>} */
const signalDurations = new Map([
  [Direction.NORTH, new Map([['GREEN', 0.15], ['YELLOW', 0.1], ['RED', 0.12]])],
  [Direction.SOUTH, new Map([['GREEN', 0.12], ['YELLOW', 0.1], ['RED', 0.12]])],
  [Direction.EAST, new Map([['GREEN', 0.15], ['YELLOW', 0.1], ['RED', 0.12]])],
  [Direction.WEST, new Map([['GREEN', 0.1], ['YELLOW', 0.1], ['RED', 0.12]])],
]);

const signals = new Map();
for (const d of Object.values(Direction)) {
  signals.set(d, new TrafficLight(d));
}

const intersection = new Intersection('demo-1', signals, signalDurations);

console.log('Starting from NORTH (sub-second phases; runs a few cycles). Ctrl+C to stop.\n');
intersection.start(Direction.NORTH);

// Let async timers print a few transitions then exit
setTimeout(() => {
  console.log('\n--- Emergency: EAST ---\n');
  intersection.emergency(Direction.EAST);
}, 1800);

setTimeout(() => {
  console.log('\nDemo window done.');
  intersection.getController().clearTimers();
  process.exit(0);
}, 4500);
