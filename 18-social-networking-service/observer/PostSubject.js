export class PostSubject {
  constructor() {
    this.observers = new Set();
  }

  register(observer) {
    this.observers.add(observer);
  }

  notify(eventName, payload) {
    for (const observer of this.observers) {
      observer.update(eventName, payload);
    }
  }
}

