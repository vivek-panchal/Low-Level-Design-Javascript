/**
 * Scripted walkthrough — mirrors VendingMachineDemo style.
 */
import { VendingMachine } from './VendingMachine.js';
import { Coin } from './Coin.js';

VendingMachine.resetInstance();
const vm = VendingMachine.getInstance();

vm.addItem('A1', 'Cola', 125, 2);
vm.addItem('B2', 'Chips', 75, 1);

console.log('--- Select + pay + dispense ---\n');
vm.selectItem('A1');
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
// 125 cents = 5 quarters
vm.dispense();

console.log('\n--- Out of stock path ---\n');
vm.selectItem('B2');
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
vm.insertCoin(Coin.QUARTER);
vm.dispense();
vm.selectItem('B2');
console.log('(expect: item not available)\n');

console.log('Cash box (cents):', vm.getCashBoxCents());
console.log('\nDone. Run `node index.js` for interactive mode.\n');
