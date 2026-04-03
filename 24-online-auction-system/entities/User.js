export class User {
  constructor(id, username, email) {
    this.id = id;
    this.username = username;
    this.email = email;
    /** @type {string[]} */
    this.notifications = [];
  }

  addNotification(msg) {
    this.notifications.unshift(`${Date.now()}: ${msg}`);
  }
}
