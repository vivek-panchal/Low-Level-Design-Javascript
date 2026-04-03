import { BookingManager } from './BookingManager.js';
import { SeatLockManager } from './SeatLockManager.js';
import { City } from './entities/City.js';
import { Cinema } from './entities/Cinema.js';
import { User } from './entities/User.js';
import { Show } from './entities/Show.js';

export class MovieBookingService {
  static #instance = null;

  static getInstance() {
    if (!MovieBookingService.#instance) {
      MovieBookingService.#instance = new MovieBookingService();
    }
    return MovieBookingService.#instance;
  }

  static resetInstance() {
    if (MovieBookingService.#instance) {
      MovieBookingService.#instance.shutdown();
    }
    MovieBookingService.#instance = null;
  }

  constructor() {
    /** @type {Map<string, import('./entities/City.js').City>} */
    this.cities = new Map();
    /** @type {Map<string, import('./entities/Cinema.js').Cinema>} */
    this.cinemas = new Map();
    /** @type {Map<string, import('./entities/Movie.js').Movie>} */
    this.movies = new Map();
    /** @type {Map<string, import('./entities/User.js').User>} */
    this.users = new Map();
    /** @type {Map<string, import('./entities/Show.js').Show>} */
    this.shows = new Map();

    this.seatLockManager = new SeatLockManager();
    this.bookingManager = new BookingManager(this.seatLockManager);
  }

  getBookingManager() {
    return this.bookingManager;
  }

  /**
   * @param {string} id
   * @param {string} name
   */
  addCity(id, name) {
    const city = new City(id, name);
    this.cities.set(city.id, city);
    return city;
  }

  /**
   * @param {string} id
   * @param {string} name
   * @param {string} cityId
   * @param {import('./entities/Screen.js').Screen[]} screens
   */
  addCinema(id, name, cityId, screens) {
    const city = this.cities.get(cityId);
    if (!city) throw new Error(`City not found: ${cityId}`);
    const cinema = new Cinema(id, name, city, screens);
    this.cinemas.set(cinema.id, cinema);
    return cinema;
  }

  /**
   * @param {import('./entities/Movie.js').Movie} movie
   */
  addMovie(movie) {
    this.movies.set(movie.id, movie);
  }

  /**
   * @param {string} id
   * @param {import('./entities/Movie.js').Movie} movie
   * @param {import('./entities/Screen.js').Screen} screen
   * @param {Date} startTime
   * @param {{ calculatePrice(seats: import('./entities/Seat.js').Seat[]): number }} pricingStrategy
   */
  addShow(id, movie, screen, startTime, pricingStrategy) {
    const show = new Show(id, movie, screen, startTime, pricingStrategy);
    this.shows.set(show.id, show);
    return show;
  }

  createUser(name, email) {
    const user = new User(name, email);
    this.users.set(user.id, user);
    return user;
  }

  /**
   * @param {string} id
   */
  getUser(id) {
    return this.users.get(id);
  }

  /**
   * @param {string} id
   */
  getShow(id) {
    return this.shows.get(id);
  }

  /**
   * @param {string} userId
   * @param {string} showId
   * @param {import('./entities/Seat.js').Seat[]} desiredSeats
   * @param {{ pay(amount: number): import('./entities/Payment.js').Payment }} paymentStrategy
   */
  bookTickets(userId, showId, desiredSeats, paymentStrategy) {
    const user = this.users.get(userId);
    const show = this.shows.get(showId);
    if (!user || !show) return null;
    return this.bookingManager.createBooking(user, show, desiredSeats, paymentStrategy);
  }

  /**
   * @param {string} movieTitle
   * @param {string} cityName
   */
  findShows(movieTitle, cityName) {
    const result = [];
    for (const show of this.shows.values()) {
      if (show.movie.title.toLowerCase() !== movieTitle.toLowerCase()) continue;
      const cinema = this.#findCinemaForShow(show);
      if (cinema && cinema.city.name.toLowerCase() === cityName.toLowerCase()) {
        result.push(show);
      }
    }
    return result;
  }

  /**
   * @param {import('./entities/Show.js').Show} show
   */
  #findCinemaForShow(show) {
    for (const cinema of this.cinemas.values()) {
      if (cinema.screens.includes(show.screen)) {
        return cinema;
      }
    }
    return null;
  }

  shutdown() {
    this.seatLockManager.shutdown();
    console.log('MovieTicketBookingSystem has been shut down.');
  }
}
