export class WalletUser {
  constructor(id, name, email, password) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    /** @type {import('./WalletAccount.js').WalletAccount[]} */
    this.accounts = [];
    /** @type {object[]} */
    this.paymentMethods = [];
  }
}
