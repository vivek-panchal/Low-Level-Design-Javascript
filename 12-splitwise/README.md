# Splitwise (Expense Sharing) — Low-Level Design (JavaScript)

Runnable **Node.js** expense-sharing model aligned with [awesome-low-level-design — Designing Splitwise](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/splitwise.md), ported from the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/splitwise).

Useful references:

- [Problem statement (Splitwise)](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/splitwise.md)
- [Java implementation folder](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/splitwise)
- [LeetCode discussion — Splitwise LLD](https://leetcode.com/discuss/post/2154270/low-level-design-of-splitwise-by-intervi-b7db/)
- [Medium — Splitwise-like expense app](https://medium.com/@techiecontent/day-10-design-a-splitwise-like-expense-sharing-app-af2336da0fdc)

---

## 1. Problem statement

1. Users with profiles; pairwise balances between users.
2. Groups with member lists (for scoped debt simplification).
3. Expenses: payer, participants, amount, description; splits computed by **strategy** (equal, exact amounts, percentages).
4. Balances update so each participant owes their share to the payer (pairwise ledger).
5. **Settle up**: one user pays another; balances adjust symmetrically.
6. **Simplify group debts**: greedy pairing on **net** balances within the group (suggested settlement edges, does not rewrite the full ledger unless you apply those payments).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Pairwise balance sheets:** Each `User` holds a map **other user → net amount** (sign = who owes whom) — works for cross-group netting at the UX layer.
- **Strategy per split type:** Equal / exact / percentage produce `Split[]` lines; **no switch on type** inside core balance math beyond strategy execution.
- **Expense pipeline:** Build `Expense` → for each split, adjust payer vs participant ledgers symmetrically.
- **Group simplify:** Sum each member’s net with other **group members only**, then greedy match creditors and debtors.

### Flow — create expense

```mermaid
flowchart TD
  A[ExpenseBuilder + strategy] --> B[Compute splits]
  B --> C[For each participant ≠ payer]
  C --> D[payer.balance += share owed]
  C --> E[participant.balance -= share]
```

### Structure

```mermaid
flowchart LR
  S[SplitwiseService] --> U[Users]
  S --> G[Groups]
  S --> E[Expenses + strategies]
  U --> BS[BalanceSheet]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `User` | id, name, email; owns a `BalanceSheet` |
| `BalanceSheet` | `Map` of other `User` → net amount (positive = other owes owner) |
| `Group` | id, name, members |
| `Expense` + `ExpenseBuilder` | built expense with timestamp and computed `Split[]` |
| `Split` | user + that user’s share of the expense |
| `Transaction` | suggested `from → to` amount (simplification output) |
| `equalSplitStrategy`, `exactSplitStrategy`, `percentageSplitStrategy` | **Strategy** pattern for split lines |
| `SplitwiseService` | **Singleton** facade: users, groups, `createExpense`, `settleUp`, `showBalanceSheet`, `simplifyGroupDebts` |
| `index.js` | interactive REPL |
| `demo.mjs` | scripted demo (mirrors `SplitwiseDemo.java`) |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class SplitwiseService {
    +addExpense()
    +getBalances()
  }
  class User
  class Group
  class Expense {
    +splitStrategy
  }
  SplitwiseService --> User
  SplitwiseService --> Group
  SplitwiseService --> Expense
```

---

## 4. How it works

- **Creating an expense:** the strategy produces one `Split` per participant (share owed). For each split where `participant !== paidBy`, the payer’s sheet gains “participant owes payer” by `amount`, and the participant’s sheet gains the opposite sign with the payer as counterparty. This matches the Java reference.
- **Settlement:** `payee` receives money from `payer`, so the same pairwise adjustment as in the Java `settleUp` method.
- **Simplification:** for each group member, sum pairwise balances **only with other members** to get a net number; sort creditors and debtors; greedily match min(credit, debt) to emit `Transaction` lines (informational; balances are unchanged until you `settle`).

Concurrency: the Java code uses `synchronized` and concurrent maps; this script is single-threaded. For production you would guard `createExpense` / `settleUp` with a lock or transactional store.

---

## 5. Commands

```bash
cd interviews/12-splitwise
node index.js
# or
npm start
npm run demo
```

REPL commands: see `h` in the program (`users`, `adduser`, `group`, `equal`, `exact`, `percent`, `balance`, `settle`, `simplify`, `expenses`, `reset`, `q`).

---

## 6. File reference

| File | Role |
|------|------|
| `entities/User.js` | user + `BalanceSheet` |
| `entities/BalanceSheet.js` | pairwise balances, `showBalances` |
| `entities/Split.js` | one participant’s share |
| `entities/Group.js` | group + members |
| `entities/Expense.js` | `Expense` + `ExpenseBuilder` |
| `entities/Transaction.js` | simplification edge |
| `strategy/equalSplitStrategy.js` | equal split |
| `strategy/exactSplitStrategy.js` | exact amounts (sum must match total) |
| `strategy/percentageSplitStrategy.js` | percentages (sum must be 100) |
| `SplitwiseService.js` | singleton service |
| `index.js` | REPL |
| `demo.mjs` | scripted demo |
| `package.json` | ESM + scripts |

---

## 7. Interviewer Q&A (short)

- **Why Strategy for splits?** New split rules (shares by weights, by sub-groups) without changing expense creation or balance math.
- **Why not store only group totals?** Splitwise-style UX needs **who owes whom** across groups; the pairwise map is a standard simplification (full graph simplification is a separate optimization).
- **Simplify vs actual payments:** `simplifyGroupDebts` returns suggested transactions; real apps might optionally apply them or show them as a settlement plan.

---

Personal practice — adapt freely.
