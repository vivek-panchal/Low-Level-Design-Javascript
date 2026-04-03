import { RideSharingService } from './RideSharingService.js';
import { RideType } from './enums/RideType.js';

RideSharingService.resetInstance();
const s = RideSharingService.getInstance();
const p = s.registerPassenger('Ann', '111');
const d = s.registerDriver('Bob', '222', 'ABC1');
s.setDriverLocation(d.id, 12.97, 77.59);
const ride = s.requestRide(p.id, 12.971, 77.591, 12.99, 77.6, RideType.REGULAR);
const near = s.findNearestDriverForRide(ride.id);
console.log('nearest', near?.driver.id, near?.distanceKm);
s.acceptRide(ride.id, d.id);
s.startRide(ride.id);
console.log('complete', s.completeRide(ride.id, { ok: true, ref: 'card_1' }));
