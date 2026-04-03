export class Passenger {
  constructor(id, name, phone) {
    this.id = id;
    this.name = name;
    this.phone = phone;
    /** @type {import('./Location.js').Location} */
    this.location = null;
  }
}
