/**
 * Interactive traffic signal playground (timed simulation uses real setTimeout).
 */
import readline from 'readline';
import { Direction } from './Direction.js';
import { TrafficLight } from './TrafficLight.js';
import { Intersection } from './Intersection.js';

function buildDefaultDurations() {
  /** @type {Map<string, Map<string, number>>} */
  const m = new Map();
  m.set(Direction.NORTH, new Map([
    ['GREEN', 4],
    ['YELLOW', 2],
    ['RED', 3],
  ]));
  m.set(Direction.SOUTH, new Map([
    ['GREEN', 3],
    ['YELLOW', 2],
    ['RED', 4],
  ]));
  m.set(Direction.EAST, new Map([
    ['GREEN', 5],
    ['YELLOW', 2],
    ['RED', 3],
  ]));
  m.set(Direction.WEST, new Map([
    ['GREEN', 2],
    ['YELLOW', 2],
    ['RED', 5],
  ]));
  return m;
}

function buildSignals() {
  /** @type {Map<string, import('./TrafficLight.js').TrafficLight>} */
  const signals = new Map();
  for (const d of Object.values(Direction)) {
    signals.set(d, new TrafficLight(d));
  }
  return signals;
}

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function status(intersection) {
  console.log(`Intersection ${intersection.getId()}:`);
  for (const d of Object.values(Direction)) {
    const light = intersection.getSignal(d);
    if (!light) continue;
    const name = light.getState().getName();
    console.log(`  ${d}: ${name}`);
  }
  console.log('');
}

function printHelp() {
  console.log(`
Commands:
  start <DIR>       Begin cycle from DIR (NORTH|SOUTH|EAST|WEST)
  override <DIR>    Manual override → GREEN for DIR (clears pending timers)
  emergency <DIR>   Emergency vehicle (same as override + EMERGENCY log)
  status            Print each direction's current light state
  h                 Help
  q                 Quit (timers keep running unless process exits)
`);
}

async function main() {
  const signals = buildSignals();
  const durations = buildDefaultDurations();
  const intersection = new Intersection('1', signals, durations);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Traffic signal system. Type h for help.\n');
  status(intersection);

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') {
        intersection.getController().clearTimers();
        console.log('Bye.');
        running = false;
        continue;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }
      if (cmd === 'status') {
        status(intersection);
        continue;
      }

      const dir = (parts[1] ?? '').toUpperCase();
      if (!(dir in Direction)) {
        if (cmd === 'start' || cmd === 'override' || cmd === 'emergency') {
          console.log('Invalid direction. Use NORTH, SOUTH, EAST, or WEST.');
        } else {
          console.log('Unknown command. Type h for help.');
        }
        continue;
      }

      if (cmd === 'start') {
        intersection.start(dir);
        continue;
      }
      if (cmd === 'override' || cmd === 'manual') {
        intersection.manualOverride(dir);
        continue;
      }
      if (cmd === 'emergency' || cmd === 'e') {
        intersection.emergency(dir);
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
