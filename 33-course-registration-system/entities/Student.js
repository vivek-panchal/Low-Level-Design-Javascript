export class Student {
  constructor(id, name, email) {
    this.id = id;
    this.name = name;
    this.email = email;
    /** @type {string[]} course codes */
    this.registeredCodes = [];
  }
}
