import { Movie } from './entities/Movie.js';
import { Seat } from './entities/Seat.js';
import { Screen } from './entities/Screen.js';
import { SeatType } from './enums/SeatType.js';
import { weekdayPricingStrategy } from './strategy/pricing/weekdayPricingStrategy.js';

/**
 * Populates the service with the same catalog as `MovieBookingDemo` (Java reference).
 * @param {import('./MovieBookingService.js').MovieBookingService} service
 */
export function seedDemoWorld(service) {
  const nyc = service.addCity('city1', 'New York');
  service.addCity('city2', 'Los Angeles');

  const matrix = new Movie('M1', 'The Matrix', 120);
  const avengers = new Movie('M2', 'Avengers: Endgame', 170);
  service.addMovie(matrix);
  service.addMovie(avengers);

  const screen1 = new Screen('S1');
  for (let i = 1; i <= 10; i += 1) {
    screen1.addSeat(new Seat(`A${i}`, 1, i, i <= 5 ? SeatType.REGULAR : SeatType.PREMIUM));
    screen1.addSeat(new Seat(`B${i}`, 2, i, i <= 5 ? SeatType.REGULAR : SeatType.PREMIUM));
  }

  service.addCinema('cinema1', 'AMC Times Square', nyc.id, [screen1]);

  const twoHours = 2 * 60 * 60 * 1000;
  const fiveHours = 5 * 60 * 60 * 1000;
  service.addShow('show1', matrix, screen1, new Date(Date.now() + twoHours), weekdayPricingStrategy);
  service.addShow('show2', avengers, screen1, new Date(Date.now() + fiveHours), weekdayPricingStrategy);

  return { matrix, avengers, screen1 };
}
