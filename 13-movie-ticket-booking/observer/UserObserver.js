export class UserObserver {
  /**
   * @param {import('../entities/User.js').User} user
   */
  constructor(user) {
    this.user = user;
  }

  /**
   * @param {import('../entities/Movie.js').Movie} movie
   */
  update(movie) {
    console.log(
      `Notification for ${this.user.name} (${this.user.id}): Movie '${movie.title}' is now available for booking!`
    );
  }
}
