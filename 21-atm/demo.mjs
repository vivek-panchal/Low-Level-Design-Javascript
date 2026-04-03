import { AtmService } from './AtmService.js';
import { OperationType } from './enums/OperationType.js';

AtmService.resetInstance();
const atm = AtmService.getInstance();
atm.seedDemoData();

console.log('--- Balance inquiry ---');
console.log(atm.insertCard('1234-5678-9012-3456'));
console.log(atm.enterPin('1234'));
console.log(atm.selectOperation(OperationType.CHECK_BALANCE));

console.log('\n--- Withdraw $130 (non-greedy note mix) ---');
console.log(atm.insertCard('1234-5678-9012-3456'));
console.log(atm.enterPin('1234'));
console.log(atm.selectOperation(OperationType.WITHDRAW_CASH, 130));
console.log('Cassette:', atm.getCassetteSnapshot());

console.log('\n--- Deposit ---');
console.log(atm.insertCard('9876-5432-1098-7654'));
console.log(atm.enterPin('4321'));
console.log(atm.selectOperation(OperationType.DEPOSIT_CASH, 100));
