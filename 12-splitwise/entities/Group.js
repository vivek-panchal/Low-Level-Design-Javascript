import { randomUUID } from 'crypto';

export class Group {
  constructor(name, members) {
    this.id = randomUUID();
    this.name = name;
    this.members = [...members];
  }

  getMembers() {
    return [...this.members];
  }
}
