export class Show {
  /**
   * @param {string} id
   * @param {import('./Movie.js').Movie} movie
   * @param {import('./Screen.js').Screen} screen
   * @param {Date} startTime
   * @param {{ calculatePrice(seats: import('./Seat.js').Seat[]): number }} pricingStrategy
   */
  constructor(id, movie, screen, startTime, pricingStrategy) {
    this.id = id;
    this.movie = movie;
    this.screen = screen;
    this.startTime = startTime;
    this.pricingStrategy = pricingStrategy;
  }
}
