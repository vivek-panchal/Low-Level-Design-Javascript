import { HotelManagementSystem } from './HotelManagementSystem.js';
import { RoomType } from './enums/RoomType.js';

HotelManagementSystem.resetInstance();
const h = HotelManagementSystem.getInstance();
const g = h.addGuest('Jane', 'j@x.com', '555');
const r = h.addRoom(RoomType.DELUXE, 120);
const res = h.bookRoom(g.id, r.id, '2026-06-01', '2026-06-03');
h.processPayment(res.id, 'cc', { last4: '4242' });
h.checkIn(res.id);
h.checkOut(res.id);
console.log('Report:', h.reportOccupancy());
