import { StockBrokerService } from './StockBrokerService.js';

StockBrokerService.resetInstance();
const b = StockBrokerService.getInstance();
const acc = b.createAccount('user1');
b.deposit(acc.id, 10_000);
b.addStock('ACME', 'Acme Inc', 100);
const buy = b.placeBuyOrder(acc.id, 'ACME', 10, 105);
console.log('buy', buy.status, buy.executedPrice);
b.updateQuote('ACME', 120);
const sell = b.placeSellOrder(acc.id, 'ACME', 5, 115);
console.log('sell', sell.status, sell.executedPrice);
console.log('balance', b.accounts.get(acc.id).balance);
console.log('holdings', b.getPortfolio(acc.id).holdings);
