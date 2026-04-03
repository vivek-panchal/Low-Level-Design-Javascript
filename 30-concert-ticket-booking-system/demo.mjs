import { ConcertTicketBookingSystem } from './ConcertTicketBookingSystem.js';

ConcertTicketBookingSystem.resetInstance();
const s = ConcertTicketBookingSystem.getInstance();
const u = s.registerUser('Fan', 'f@x.com');
const c = s.addConcert('The Band', 'Arena', '2026-09-15T20:00:00Z');
const seats = c.availableSeats();
const b = s.bookTickets(u.id, c.id, [seats[0].id], { success: true });
console.log('Booking:', b.confirmationCode);
console.log('Search:', s.searchConcerts({ artist: 'Band' }));
for (let i = 1; i < seats.length; i++) s.bookTickets(u.id, c.id, [seats[i].id], { success: true });
console.log('Sold out?', c.soldOut());
console.log('Waitlist pos:', s.joinWaitlist(c.id, u.id));
s.cancelBooking(b.id);
console.log('After cancel waitlist promoted (first user popped internally)');
