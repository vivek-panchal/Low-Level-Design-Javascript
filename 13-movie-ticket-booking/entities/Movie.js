export class Movie {
  constructor(id, title, durationInMinutes) {
    this.id = id;
    this.title = title;
    this.durationInMinutes = durationInMinutes;
    /** @type {{ update(movie: import('./Movie.js').Movie): void }[]} */
    this._observers = [];
  }

  addObserver(observer) {
    this._observers.push(observer);
  }

  removeObserver(observer) {
    const i = this._observers.indexOf(observer);
    if (i >= 0) this._observers.splice(i, 1);
  }

  notifyObservers() {
    for (const observer of this._observers) {
      observer.update(this);
    }
  }
}
