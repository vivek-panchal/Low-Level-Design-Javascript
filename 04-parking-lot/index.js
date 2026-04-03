/**
 * Terminal-controlled parking lot — model aligned with:
 * https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/ParkingLot
 */
import readline from 'readline';
import { ParkingLot } from './ParkingLot.js';
import { createFloor } from './FloorFactory.js';
import { createVehicle } from './VehicleFactory.js';
import { runAutoParkingDemo } from './autoSimulation.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function readInt(rl, label, opts = {}) {
  const { min = 0, max = 1e6, defaultValue } = opts;
  const defHint = defaultValue != null ? ` [${defaultValue}]` : '';
  let chosen = null;
  while (chosen === null) {
    const line = String((await ask(rl, `${label}${defHint}: `)) ?? '').trim();
    const raw = line === '' && defaultValue != null ? String(defaultValue) : line;
    const n = parseInt(raw, 10);
    if (!Number.isInteger(n)) {
      console.log('Enter a whole number.');
      continue;
    }
    if (n < min || n > max) {
      console.log(`Must be between ${min} and ${max}.`);
      continue;
    }
    chosen = n;
  }
  return chosen;
}

async function readText(rl, label, defaultValue = '') {
  const line = String((await ask(rl, `${label}${defaultValue ? ` [${defaultValue}]` : ''}: `)) ?? '').trim();
  return line || defaultValue;
}

async function readRateDollars(rl) {
  let ok = null;
  while (ok === null) {
    const line =
      String((await ask(rl, 'Hourly rate in dollars (0 = no fee) [0]: ')) ?? '').trim() || '0';
    const n = parseFloat(line.replace(/,/g, ''));
    if (!Number.isFinite(n) || n < 0) {
      console.log('Enter a non-negative number.');
      continue;
    }
    ok = Math.round(n * 100);
  }
  return ok;
}

async function buildGarageFromTerminal(rl) {
  console.log('\n======== Parking lot setup ========');
  console.log('Design: each spot allows exactly one vehicle type — Bike, Car, or Truck.');
  console.log('(Same idea as awesome-low-level-design TypeScript ParkingLot.)\n');

  const name = await readText(rl, 'Garage name', 'Main Garage');
  const numFloors = await readInt(rl, 'How many floors', { min: 1, max: 30 });

  const floors = [];
  for (let level = 1; level <= numFloors; level++) {
    console.log(`\n--- Floor ${level} / ${numFloors} ---`);
    const bike = await readInt(rl, '  Bike (2-wheeler) spots', { min: 0, max: 2000 });
    const car = await readInt(rl, '  Car spots', { min: 0, max: 2000 });
    const truck = await readInt(rl, '  Truck spots', { min: 0, max: 2000 });
    floors.push(createFloor(level, { bike, car, truck }));
  }

  const hourlyRateCents = await readRateDollars(rl);

  ParkingLot.resetInstance();
  const lot = ParkingLot.getInstance(name, { hourlyRateCents });
  for (const f of floors) {
    lot.addFloor(f);
  }

  console.log('\nGarage configured (singleton instance).');
  if (hourlyRateCents > 0) {
    console.log(`  Hourly rate: $${(hourlyRateCents / 100).toFixed(2)}/hr (min 1 billable hour on exit)`);
  }
  lot.spotAvailability();
  return lot;
}

function buildQuickPresetLot() {
  ParkingLot.resetInstance();
  const lot = ParkingLot.getInstance('Auto Demo Garage', { hourlyRateCents: 150 });
  lot.addFloor(createFloor(1, { bike: 2, car: 3, truck: 1 }));
  lot.addFloor(createFloor(2, { bike: 1, car: 2, truck: 2 }));
  console.log(
    '\nQuick preset: 2 floors — F1: bike×2, car×3, truck×1 · F2: bike×1, car×2, truck×2',
  );
  lot.spotAvailability();
  return lot;
}

/** @param {readline.Interface} rl */
async function chooseRunMode(rl) {
  console.log('\n-------- How to run? --------');
  console.log('  1  Manual  — you enter park / unpark commands (after garage setup).');
  console.log('  2  Auto    — after setup, fill every spot + edge cases; all steps logged.');
  console.log('              (like Snake & Ladder auto-play.)\n');
  return readInt(rl, 'Choice', { min: 1, max: 2, defaultValue: 1 });
}

/** @param {readline.Interface} rl */
async function buildGarageForAutoMode(rl) {
  const c = await readInt(rl, 'Garage: 1 = custom setup, 2 = quick preset', {
    min: 1,
    max: 2,
    defaultValue: 2,
  });
  if (c === 2) return buildQuickPresetLot();
  return buildGarageFromTerminal(rl);
}

function printHelp(lot) {
  const rate = lot.getHourlyRateCents();
  const feeLine =
    rate > 0 ? `Unpark prints fee @ $${(rate / 100).toFixed(2)}/hr` : 'No parking fee configured';
  console.log(`
Commands (plate = one token, e.g. MH12AB1234)
  ${bold('park')} ${bold('bike|b')} <plate>   Park bike
  ${bold('park')} ${bold('car|c')} <plate>    Park car
  ${bold('park')} ${bold('truck|t')} <plate>  Park truck
  ${bold('unpark')} <plate>        Leave (uses plate → spot map)
  ${bold('a')}                  Availability
  ${bold('parked')}              List parked vehicles
  ${bold('new')}                 Reconfigure garage (new singleton)
  ${bold('h')} ${bold('q')}                 Help / quit

${feeLine}
`);
}

function bold(s) {
  return `\x1b[1m${s}\x1b[0m`;
}

function parseParkKind(token) {
  const t = (token || '').toLowerCase();
  if (t === 'b' || t === 'bike' || t === '2w' || t === 'motorcycle') return 'bike';
  if (t === 'c' || t === 'car') return 'car';
  if (t === 't' || t === 'truck' || t === 'bus') return 'truck';
  return null;
}

async function commandLoop(rl, lotRef) {
  let lot = lotRef;
  printHelp(lot);
  let running = true;
  while (running) {
    const line = String((await ask(rl, '\n> ')) ?? '').trim();
    if (!line) continue;
    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();

    if (cmd === 'q' || cmd === 'quit') {
      console.log('Bye.');
      running = false;
      continue;
    }
    if (cmd === 'h' || cmd === 'help') {
      printHelp(lot);
      continue;
    }
    if (cmd === 'a' || cmd === 'availability') {
      lot.spotAvailability();
      continue;
    }
    if (cmd === 'parked' || cmd === 'p' || cmd === 'list') {
      const rows = lot.listParked();
      if (rows.length === 0) console.log('No vehicles parked.');
      else {
        console.log('\nParked:');
        for (const r of rows) {
          console.log(`  ${r.plate}  (${r.kind})  floor ${r.floor}  ${r.spotName}`);
        }
      }
      continue;
    }

    if (cmd === 'new') {
      lot = await buildGarageFromTerminal(rl);
      printHelp(lot);
      continue;
    }

    if (cmd === 'park') {
      const kind = parseParkKind(parts[1]);
      const finalPlate = parts.slice(2).join(' ').trim();
      if (!kind || !finalPlate) {
        console.log('Usage: park <bike|car|truck> <plate>');
        continue;
      }
      try {
        const vehicle = createVehicle(kind, finalPlate);
        const res = lot.parkCar(vehicle);
        if (!res.ok) console.log('Park failed:', res.reason);
        else console.log(`Parked ${finalPlate} on floor ${res.floor} at ${res.spotName}`);
      } catch (e) {
        console.log(e instanceof Error ? e.message : e);
      }
      lot.spotAvailability();
      continue;
    }

    if (cmd === 'unpark') {
      const plate = parts.slice(1).join(' ').trim();
      if (!plate) {
        console.log('Usage: unpark <plate>');
        continue;
      }
      const out = lot.unparkCar(plate);
      if (!out.ok) console.log(out.reason);
      else if (out.feeCents != null) console.log(`Unparked. Fee: $${(out.feeCents / 100).toFixed(2)}`);
      else console.log('Unparked.');
      lot.spotAvailability();
      continue;
    }

    console.log('Unknown command. Type h for help.');
  }
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const mode = await chooseRunMode(rl);

    if (mode === 2) {
      const lot = await buildGarageForAutoMode(rl);
      runAutoParkingDemo(lot);
      const more = String((await ask(rl, 'Open manual command mode now? (y/N): ')) ?? '')
        .trim()
        .toLowerCase();
      if (more === 'y' || more === 'yes') {
        printHelp(lot);
        await commandLoop(rl, lot);
      }
    } else {
      const lot = await buildGarageFromTerminal(rl);
      await commandLoop(rl, lot);
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
