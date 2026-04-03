import { SplitwiseService } from './SplitwiseService.js';
import { ExpenseBuilder } from './entities/Expense.js';
import { equalSplitStrategy } from './strategy/equalSplitStrategy.js';
import { exactSplitStrategy } from './strategy/exactSplitStrategy.js';
import { percentageSplitStrategy } from './strategy/percentageSplitStrategy.js';

SplitwiseService.resetInstance();
const service = SplitwiseService.getInstance();

const alice = service.addUser('Alice', 'alice@a.com');
const bob = service.addUser('Bob', 'bob@b.com');
const charlie = service.addUser('Charlie', 'charlie@c.com');
const david = service.addUser('David', 'david@d.com');

const friendsGroup = service.addGroup('Friends Trip', [alice, bob, charlie, david]);

console.log('--- System Setup Complete ---\n');

console.log('--- Use Case 1: Equal Split ---');
service.createExpense(
  new ExpenseBuilder()
    .setDescription('Dinner')
    .setAmount(1000)
    .setPaidBy(alice)
    .setParticipants([alice, bob, charlie, david])
    .setSplitStrategy(equalSplitStrategy)
    .build()
);

service.showBalanceSheet(alice.id);
service.showBalanceSheet(bob.id);
console.log();

console.log('--- Use Case 2: Exact Split ---');
service.createExpense(
  new ExpenseBuilder()
    .setDescription('Movie Tickets')
    .setAmount(370)
    .setPaidBy(alice)
    .setParticipants([bob, charlie])
    .setSplitStrategy(exactSplitStrategy)
    .setSplitValues([120, 250])
    .build()
);

service.showBalanceSheet(alice.id);
service.showBalanceSheet(bob.id);
console.log();

console.log('--- Use Case 3: Percentage Split ---');
service.createExpense(
  new ExpenseBuilder()
    .setDescription('Groceries')
    .setAmount(500)
    .setPaidBy(david)
    .setParticipants([alice, bob, charlie])
    .setSplitStrategy(percentageSplitStrategy)
    .setSplitValues([40, 30, 30])
    .build()
);

console.log('--- Balances After All Expenses ---');
service.showBalanceSheet(alice.id);
service.showBalanceSheet(bob.id);
service.showBalanceSheet(charlie.id);
service.showBalanceSheet(david.id);
console.log();

console.log("--- Use Case 4: Simplify Group Debts for 'Friends Trip' ---");
const simplifiedDebts = service.simplifyGroupDebts(friendsGroup.id);
if (simplifiedDebts.length === 0) {
  console.log('All debts are settled within the group!');
} else {
  simplifiedDebts.forEach((t) => console.log(String(t)));
}
console.log();

service.showBalanceSheet(bob.id);

console.log('--- Use Case 5: Partial Settlement ---');
service.settleUp(bob.id, alice.id, 100);

console.log('--- Balances After Partial Settlement ---');
service.showBalanceSheet(alice.id);
service.showBalanceSheet(bob.id);
