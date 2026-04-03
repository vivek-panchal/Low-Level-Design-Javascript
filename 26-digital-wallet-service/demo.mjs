import { DigitalWalletService } from './DigitalWalletService.js';
import { Currency } from './enums/Currency.js';

DigitalWalletService.resetInstance();
const w = DigitalWalletService.getInstance();
const u1 = w.createUser('A', 'a@x.com', 'p');
const u2 = w.createUser('B', 'b@x.com', 'p');
const usd = w.createAccount(u1.id, Currency.USD);
const eur = w.createAccount(u2.id, Currency.EUR);
w.deposit(u1.id, usd.id, 500);
w.addPaymentMethod(u1.id, 'CARD', 'Visa', { last4: '1111' });
w.transferBetweenUsers(u1.id, usd.id, eur.id, 100);
console.log('U2 EUR balance:', w.getAccount(eur.id).balance);
console.log('Statement USD:', w.getStatement(u1.id, usd.id));
