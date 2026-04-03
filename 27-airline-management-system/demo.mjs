import { AirlineManagementSystem } from './AirlineManagementSystem.js';
import { Aircraft } from './entities/Aircraft.js';

AirlineManagementSystem.resetInstance();
const a = AirlineManagementSystem.getInstance();
const p = a.registerPassenger('Pat', 'p@x.com', '555');
const ac = new Aircraft('N123', 'A320', 4);
const f = a.addFlight('FX101', 'SFO', 'JFK', '2026-07-10', ac);
const hits = a.searchFlights('SFO', 'JFK', '2026-07-10');
const seat = hits[0].seats[0].seatNumber;
const b = a.bookSeat(p.id, f.id, seat, { ok: true, ref: 'PAY1' });
console.log('Booking:', b);
console.log('Cancel:', a.cancelBooking(b.id, { full: true }));
a.setPassengerBaggage(p.id, 23);
console.log('Baggage kg:', p.baggageKg);
