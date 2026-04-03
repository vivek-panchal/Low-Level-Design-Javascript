/**
 * Non-interactive demo — same model as awesome-low-level-design Main.ts flow.
 * @see https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/ParkingLot
 */
import { ParkingLot } from './ParkingLot.js';
import { createFloor } from './FloorFactory.js';
import { Car, Bike, Truck } from './Vehicle.js';

ParkingLot.resetInstance();
const parkYourCar = ParkingLot.getInstance('ParkYourCar', { hourlyRateCents: 200 });

const f1 = createFloor(1, { bike: 1, car: 2, truck: 0 });
const f2 = createFloor(2, { bike: 0, car: 2, truck: 1 });

parkYourCar.addFloor(f1);
parkYourCar.addFloor(f2);

console.log(parkYourCar.name);
parkYourCar.spotAvailability();

const car1 = new Car('car-1');
const car2 = new Car('car-2');
const bike1 = new Bike('bike-1');

console.log('\n--- park ---');
console.log(parkYourCar.parkCar(car1));
console.log(parkYourCar.parkCar(car2));
console.log(parkYourCar.parkCar(bike1));
parkYourCar.spotAvailability();

console.log('\n--- unpark car-1 ---');
console.log(parkYourCar.unparkCar('car-1'));
parkYourCar.spotAvailability();
