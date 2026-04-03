import readline from 'readline';
import { SplitwiseService } from './SplitwiseService.js';
import { ExpenseBuilder } from './entities/Expense.js';
import { equalSplitStrategy } from './strategy/equalSplitStrategy.js';
import { exactSplitStrategy } from './strategy/exactSplitStrategy.js';
import { percentageSplitStrategy } from './strategy/percentageSplitStrategy.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function printHelp() {
  console.log(`
Commands:
  users                         List users (id, name, email)
  adduser <name> <email>        Register a user
  group <name> <memberId> ...     Create group with members (by user id)
  balance <userId>              Show balance sheet for user
  equal <amount> <paidById> <participantId> ...   Equal split among participants
  exact <amount> <paidById> <userId1> <amt1> <userId2> <amt2> ...
  percent <amount> <paidById> <userId1> <pct1> <userId2> <pct2> ...
  settle <payerId> <payeeId> <amount>   Record settlement (payer pays payee)
  simplify <groupId>            Greedy debt simplification within group
  expenses                      List recorded expense descriptions
  reset                         Clear singleton state
  h                             Help
  q                             Quit
`);
}

function parseIds(service, tokens) {
  const users = [];
  for (const id of tokens) {
    const u = service.getUser(id);
    if (!u) {
      console.log(`Unknown user id: ${id}`);
      return null;
    }
    users.push(u);
  }
  return users;
}

async function main() {
  SplitwiseService.resetInstance();
  let service = SplitwiseService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Splitwise-style expense sharing. Type h for help.\n');

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const p = line.split(/\s+/).filter(Boolean);
      const cmd = p[0].toLowerCase();
      if (cmd === 'q' || cmd === 'quit') {
        running = false;
        continue;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }
      if (cmd === 'reset') {
        SplitwiseService.resetInstance();
        service = SplitwiseService.getInstance();
        console.log('Service reset.\n');
        continue;
      }
      if (cmd === 'users') {
        for (const u of service.users.values()) {
          console.log(`${u.id}  ${u.name}  ${u.email}`);
        }
        console.log('');
        continue;
      }
      if (cmd === 'expenses') {
        if (service.expenses.length === 0) console.log('No expenses yet.\n');
        else {
          for (const e of service.expenses) {
            console.log(`${e.description}  $${e.amount}  paid by ${e.paidBy.name}`);
          }
          console.log('');
        }
        continue;
      }
      if (cmd === 'adduser') {
        if (p.length < 3) {
          console.log('Usage: adduser <name> <email>');
          continue;
        }
        const name = p[1];
        const email = p.slice(2).join(' ');
        const u = service.addUser(name, email);
        console.log(`Created user ${u.name} id=${u.id}\n`);
        continue;
      }
      if (cmd === 'group') {
        if (p.length < 3) {
          console.log('Usage: group <name> <memberId> ...');
          continue;
        }
        const name = p[1];
        const ids = p.slice(2);
        const members = parseIds(service, ids);
        if (!members) continue;
        const g = service.addGroup(name, members);
        console.log(`Group "${g.name}" id=${g.id}\n`);
        continue;
      }
      if (cmd === 'balance') {
        if (p.length !== 2) {
          console.log('Usage: balance <userId>');
          continue;
        }
        try {
          service.showBalanceSheet(p[1]);
        } catch (e) {
          console.log(e.message);
        }
        console.log('');
        continue;
      }
      if (cmd === 'equal') {
        if (p.length < 4) {
          console.log('Usage: equal <amount> <paidById> <participantId> ...');
          continue;
        }
        const amount = Number.parseFloat(p[1]);
        if (!Number.isFinite(amount) || amount <= 0) {
          console.log('Invalid amount');
          continue;
        }
        const paidById = p[2];
        const partIds = p.slice(3);
        const paidBy = service.getUser(paidById);
        if (!paidBy) {
          console.log('Unknown paidBy user');
          continue;
        }
        const participants = parseIds(service, partIds);
        if (!participants) continue;
        service.createExpense(
          new ExpenseBuilder()
            .setDescription('Expense')
            .setAmount(amount)
            .setPaidBy(paidBy)
            .setParticipants(participants)
            .setSplitStrategy(equalSplitStrategy)
            .build()
        );
        console.log('');
        continue;
      }
      if (cmd === 'exact') {
        if (p.length < 6 || (p.length - 3) % 2 !== 0) {
          console.log('Usage: exact <amount> <paidById> <userId1> <amt1> <userId2> <amt2> ...');
          continue;
        }
        const amount = Number.parseFloat(p[1]);
        const paidBy = service.getUser(p[2]);
        if (!Number.isFinite(amount) || amount <= 0 || !paidBy) {
          console.log('Invalid amount or paidBy');
          continue;
        }
        const pairs = [];
        for (let i = 3; i < p.length; i += 2) {
          const uid = p[i];
          const amt = Number.parseFloat(p[i + 1]);
          const u = service.getUser(uid);
          if (!u || !Number.isFinite(amt)) {
            console.log(`Invalid pair at ${uid}`);
            pairs.length = 0;
            break;
          }
          pairs.push([u, amt]);
        }
        if (pairs.length === 0) continue;
        const participants = pairs.map((x) => x[0]);
        const splitValues = pairs.map((x) => x[1]);
        try {
          service.createExpense(
            new ExpenseBuilder()
              .setDescription('Exact expense')
              .setAmount(amount)
              .setPaidBy(paidBy)
              .setParticipants(participants)
              .setSplitStrategy(exactSplitStrategy)
              .setSplitValues(splitValues)
              .build()
          );
        } catch (e) {
          console.log(e.message);
        }
        console.log('');
        continue;
      }
      if (cmd === 'percent' || cmd === 'percentage') {
        if (p.length < 6 || (p.length - 3) % 2 !== 0) {
          console.log('Usage: percent <amount> <paidById> <userId1> <pct1> <userId2> <pct2> ...');
          continue;
        }
        const amount = Number.parseFloat(p[1]);
        const paidBy = service.getUser(p[2]);
        if (!Number.isFinite(amount) || amount <= 0 || !paidBy) {
          console.log('Invalid amount or paidBy');
          continue;
        }
        const pairs = [];
        for (let i = 3; i < p.length; i += 2) {
          const uid = p[i];
          const pct = Number.parseFloat(p[i + 1]);
          const u = service.getUser(uid);
          if (!u || !Number.isFinite(pct)) {
            pairs.length = 0;
            break;
          }
          pairs.push([u, pct]);
        }
        if (pairs.length === 0) {
          console.log('Invalid participants or percentages');
          continue;
        }
        const participants = pairs.map((x) => x[0]);
        const splitValues = pairs.map((x) => x[1]);
        try {
          service.createExpense(
            new ExpenseBuilder()
              .setDescription('Percentage expense')
              .setAmount(amount)
              .setPaidBy(paidBy)
              .setParticipants(participants)
              .setSplitStrategy(percentageSplitStrategy)
              .setSplitValues(splitValues)
              .build()
          );
        } catch (e) {
          console.log(e.message);
        }
        console.log('');
        continue;
      }
      if (cmd === 'settle') {
        if (p.length !== 4) {
          console.log('Usage: settle <payerId> <payeeId> <amount>');
          continue;
        }
        const amt = Number.parseFloat(p[3]);
        if (!Number.isFinite(amt) || amt <= 0) {
          console.log('Invalid amount');
          continue;
        }
        try {
          service.settleUp(p[1], p[2], amt);
        } catch (e) {
          console.log(e.message);
        }
        console.log('');
        continue;
      }
      if (cmd === 'simplify') {
        if (p.length !== 2) {
          console.log('Usage: simplify <groupId>');
          continue;
        }
        try {
          const txs = service.simplifyGroupDebts(p[1]);
          if (txs.length === 0) console.log('All debts are settled within the group!');
          else txs.forEach((t) => console.log(String(t)));
        } catch (e) {
          console.log(e.message);
        }
        console.log('');
        continue;
      }
      console.log('Unknown command. Type h for help.\n');
    }
  } finally {
    rl.close();
  }
}

main();
