import readline from 'readline';
import { ElevatorSystem } from './ElevatorSystem.js';
import { Direction } from './Direction.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function printHelp() {
  console.log(`
Commands:
  hall <floor> <up|down>     External hall call
  cab <elevatorId> <floor>   Internal cabin request
  tick [n]                   Advance simulation by n steps (default 1)
  status                     Print elevator states
  reset                      Reset singleton
  h                          Help
  q                          Quit
`);
}

function printStatus(system) {
  const rows = system.listSnapshots();
  for (const r of rows) {
    console.log(
      `E${r.id} floor=${r.floor} dir=${r.direction} up=[${r.upQueue.join(',')}] down=[${r.downQueue.join(',')}]`
    );
  }
  console.log('');
}

async function main() {
  ElevatorSystem.resetInstance();
  let system = ElevatorSystem.getInstance({ numElevators: 3, minFloor: 0, maxFloor: 9 });
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Elevator system simulation. Type h for help.\n');
  printStatus(system);

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const p = line.split(/\s+/).filter(Boolean);
      const cmd = p[0].toLowerCase();
      if (cmd === 'q' || cmd === 'quit') {
        running = false;
        continue;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }
      if (cmd === 'status' || cmd === 's') {
        printStatus(system);
        continue;
      }
      if (cmd === 'reset') {
        ElevatorSystem.resetInstance();
        system = ElevatorSystem.getInstance({ numElevators: 3, minFloor: 0, maxFloor: 9 });
        printStatus(system);
        continue;
      }
      if (cmd === 'tick') {
        const n = Number.parseInt(p[1] ?? '1', 10);
        const steps = Number.isInteger(n) && n > 0 ? n : 1;
        for (let i = 0; i < steps; i += 1) system.step();
        printStatus(system);
        continue;
      }
      if (cmd === 'hall') {
        const floor = Number.parseInt(p[1], 10);
        const dirToken = (p[2] ?? '').toLowerCase();
        const dir = dirToken === 'up' ? Direction.UP : dirToken === 'down' ? Direction.DOWN : null;
        if (!Number.isInteger(floor) || !dir) {
          console.log('Usage: hall <floor> <up|down>');
          continue;
        }
        const id = system.requestElevator(floor, dir);
        console.log(id ? `Assigned elevator E${id}` : 'No elevator available');
        continue;
      }
      if (cmd === 'cab') {
        const id = Number.parseInt(p[1], 10);
        const floor = Number.parseInt(p[2], 10);
        if (!Number.isInteger(id) || !Number.isInteger(floor)) {
          console.log('Usage: cab <elevatorId> <floor>');
          continue;
        }
        try {
          system.selectFloor(id, floor);
          console.log('Added cabin request');
        } catch (e) {
          console.log(String(e.message));
        }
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
