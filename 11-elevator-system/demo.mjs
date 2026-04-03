import { ElevatorSystem } from './ElevatorSystem.js';
import { Direction } from './Direction.js';

ElevatorSystem.resetInstance();
const system = ElevatorSystem.getInstance({ numElevators: 2, minFloor: 0, maxFloor: 9 });

console.log('--- Elevator demo ---\n');
console.log('Hall call: floor 5 UP');
console.log('Assigned:', system.requestElevator(5, Direction.UP));
for (let i = 0; i < 6; i += 1) system.step();

console.log('Cab request: E1 -> floor 9');
system.selectFloor(1, 9);
for (let i = 0; i < 5; i += 1) system.step();

console.log('Hall call: floor 2 DOWN');
console.log('Assigned:', system.requestElevator(2, Direction.DOWN));
for (let i = 0; i < 7; i += 1) system.step();

for (const s of system.listSnapshots()) {
  console.log(`E${s.id} floor=${s.floor} dir=${s.direction} up=[${s.upQueue.join(',')}] down=[${s.downQueue.join(',')}]`);
}

console.log('\nDemo done. Run `node index.js` for interactive mode.\n');
