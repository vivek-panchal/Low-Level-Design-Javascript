import { MovieBookingService } from './MovieBookingService.js';
import { SeatStatus } from './enums/SeatStatus.js';
import { createCreditCardPaymentStrategy } from './strategy/payment/creditCardPaymentStrategy.js';
import { UserObserver } from './observer/UserObserver.js';
import { seedDemoWorld } from './seed.js';

MovieBookingService.resetInstance();
const service = MovieBookingService.getInstance();

const { avengers } = seedDemoWorld(service);

const alice = service.createUser('Alice', 'alice@example.com');
const aliceObserver = new UserObserver(alice);
avengers.addObserver(aliceObserver);

console.log('\n--- Notifying Observers about Movie Release ---');
avengers.notifyObservers();

console.log("\n--- Alice's Booking Flow ---");
const cityName = 'New York';
const movieTitle = 'Avengers: Endgame';

const availableShows = service.findShows(movieTitle, cityName);
if (availableShows.length === 0) {
  console.log(`No shows found for ${movieTitle} in ${cityName}`);
} else {
  const selectedShow = availableShows[0];
  const availableSeats = selectedShow.screen.seats.filter((s) => s.status === SeatStatus.AVAILABLE);
  console.log(
    `Available seats for '${selectedShow.movie.title}' at ${selectedShow.startTime.toISOString()}: ${availableSeats.map((s) => s.id).join(', ')}`
  );

  const desiredSeats = [availableSeats[2], availableSeats[3]];
  console.log(`Alice selects seats: ${desiredSeats.map((s) => s.id).join(', ')}`);

  const paymentStrategy = createCreditCardPaymentStrategy('1234-5678-9876-5432', '123', {
    failureRate: 0,
  });

  const booking = service.bookTickets(alice.id, selectedShow.id, desiredSeats, paymentStrategy);

  if (booking) {
    console.log('\n--- Booking Successful! ---');
    console.log(`Booking ID: ${booking.id}`);
    console.log(`User: ${booking.user.name}`);
    console.log(`Movie: ${booking.show.movie.title}`);
    console.log(`Seats: ${booking.seats.map((s) => s.id).join(', ')}`);
    console.log(`Total Amount: $${booking.totalAmount.toFixed(2)}`);
    console.log(`Payment Status: ${booking.payment.status}`);
  } else {
    console.log('Booking failed.');
  }

  console.log("\nSeat status after Alice's booking:");
  desiredSeats.forEach((seat) => console.log(`Seat ${seat.id} status: ${seat.status}`));
}

service.shutdown();
