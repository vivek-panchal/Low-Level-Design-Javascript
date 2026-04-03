# Vending Machine — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** vending machine modeled on [awesome-low-level-design — Designing a Vending Machine](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/vending-machine.md) and its [TypeScript implementation](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/VendingMachine) (`Item`, `Inventory`, `Coin`, **state pattern**, **singleton** `VendingMachine`). Community discussions: [LeetCode — Design a Vending Machine](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/) and [comments](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/comments/543982/).

---

## 1. Problem statement

From the [problem spec](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/vending-machine.md):

1. **Products** with **price** and **quantity** (per SKU / code).
2. Accept **coins** (US cents in the reference: penny, nickel, dime, quarter).
3. **Dispense** the selected product and **return change** when payment exceeds price.
4. Track **inventory** (stock per code).
5. **Concurrency** — production code would use locks / queues; this **CLI** is single-threaded; see §8.
6. **Operator** actions: **restock**, **collect** revenue (this repo tracks a **cash box** in cents when items sell).
7. **Errors**: insufficient funds (cannot dispense until paid), **out of stock** (selection rejected in `Idle`).

**Out of scope:** bills/notes (only **coins** + generic `insert <cents>`), card payments, physical hardware.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **State pattern:** `Idle`, `HasMoney`, `Dispensing` (names may vary) — valid transitions only (e.g. cannot dispense from idle without payment).
- **Singleton machine:** One facade for inventory, inserted coins, and selection.
- **Inventory + pricing:** Per-SKU stock; dispense decrements count; change = inserted − price.

### Flow — select and dispense

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> HasMoney: insert coins
  HasMoney --> Idle: refund / cancel
  HasMoney --> Dispensing: select valid item + enough money
  Dispensing --> Idle: dispense + change
```

### Structure

```mermaid
flowchart TB
  VM[VendingMachine] --> Inv[Inventory]
  VM --> St[State]
  VM --> Cash[Cash / inserted amount]
```

---

## 3. Solution shape (GitHub-aligned)

| Piece | Responsibility |
|-------|----------------|
| **`Coin`** | Enum-style values in **cents** (`PENNY` 1 … `QUARTER` 25). |
| **`Item`** | `code`, `name`, `price` (cents). |
| **`Inventory`** | `Map` of code → `Item` + `Map` of code → **stock**; `addItem`, `isAvailable`, `reduceStock`, `restock`. |
| **`VendingMachine`** | **Singleton** `getInstance()` / `resetInstance()`; **balance**, **selectedItemCode**, **`dispenseItem`**, **`insertCoin`**, **`selectItem`**, **`dispense`**, **`refund`**. |
| **States** (`MachineStates.js`) | **`Idle`**: select product or prompt for selection first. **`ItemSelected`**: insert coins until `balance >= price` → **HasMoney**. **`HasMoney`**: **dispense** → **Dispensing** + `dispenseItem()`. **`Dispensing`**: no-op / wait (transient). |
| **`index.js`** | Terminal commands: `select`, `coin`, `insert`, `dispense`, `refund`, `restock`, `collect`. |

**Patterns:** **Singleton** (`VendingMachine`), **State** (four concrete states), **Strategy**-like (states swap behavior without giant `if` chains).

States live in **one module** (`MachineStates.js`) to avoid circular imports between `VendingMachine.js` and each state file in ESM.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class VendingMachine {
    +insertCoin()
    +selectProduct()
    +dispense()
  }
  class VendingState
  class InventorySlot
  class Coin
  VendingMachine --> VendingState
  VendingMachine --> InventorySlot
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Happy path

1. **`Idle`**: user **`select A1`** → if in stock → **`ItemSelected`**, `selectedItemCode = A1`.
2. **`ItemSelected`**: user **`insert`** coins → `balance` increases; when `balance >= item.price` → **`HasMoney`**.
3. **`HasMoney`**: user **`dispense`** → switch to **`Dispensing`**, call **`dispenseItem()`**:
   - `reduceStock`, subtract price from `balance`, add price to **`_cashBox`**, print **change** if `balance > 0` after subtract, then **`resetToIdleState`** → **`Idle`**.

### 3.2 Refund

- **`ItemSelected`** / **`HasMoney`**: **`refund()`** returns inserted money (`refundBalance` prints amount), clears selection, **`Idle`**.

### 3.3 Out of stock

- In **`Idle`**, **`select`** calls `inventory.isAvailable(code)`; if false → message and stay idle.

---

## 5. Commands to run

```bash
cd interviews/07-vending-machine
node index.js
# or npm start
npm run demo
```

Use a **TTY** for interactive mode.

---

## 6. Terminal commands

| Command | Action |
|---------|--------|
| `list` | State, balance, cash box, catalog + stock |
| `select <code>` | Choose product (e.g. `A1`) |
| `coin <name>` | `penny` \| `nickel` \| `dime` \| `quarter` (aliases `p` `n` `d` `q`) |
| `insert <cents>` | Insert any positive integer cents |
| `dispense` | Purchase when in **HasMoney** |
| `refund` | Cancel and return inserted coins |
| `restock <code> <n>` | Add stock |
| `collect` | Operator: print and clear **cash box** tally |
| `reset` | New singleton + default seed |
| `h` / `q` | Help / quit |

**Example:** `select A1` → `coin q` ×5 (125¢) → `dispense`.

---

## 7. File reference

| File | Role |
|------|------|
| `Coin.js` | Denominations + `parseCoin`. |
| `Item.js` | Product DTO. |
| `Inventory.js` | Catalog + stock maps. |
| `MachineStates.js` | `IdleState`, `ItemSelectedState`, `HasMoneyState`, `DispensingState`. |
| `VendingMachine.js` | Singleton + orchestration + `dispenseItem` + cash box. |
| `index.js` | REPL. |
| `demo.mjs` | Scripted demo. |
| `package.json` | ESM, `start` / `demo`. |

---

## 8. Interviewer Q&A (short)

**Q: Why state pattern?**  
**A:** Behavior depends on whether the user has selected an item, paid enough, etc.; states avoid nested `if`/`switch` on the machine.

**Q: Why singleton?**  
**A:** One physical machine per process in the reference; tests use `resetInstance()`.

**Q: Thread safety?**  
**A:** Use a **lock** or **single-writer queue** for `insertCoin` / `dispense` in a server; Node’s main thread is single-threaded for this demo.

**Q: Where is change computed?**  
**A:** After subtracting price, remaining **`balance`** is printed as change, then idle reset clears it.

---

## 9. Cross-questions

| Follow-up | Direction |
|-----------|-----------|
| **Notes + coins** | Extend `insert` to accept `note 100` (cents) or separate `Note` enum. |
| **Concurrency** | Mutex per `VendingMachine` id; or serialize with a queue. |
| **Persistence** | Save inventory + cash box to SQLite between runs. |

---

## 10. References

- [awesome-low-level-design — problem (vending-machine.md)](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/vending-machine.md)
- [TypeScript solution — VendingMachine](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/VendingMachine)
- [LeetCode — Design a Vending Machine (discussion)](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/)
- [Comment thread](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/comments/543982/)
- [Additional comments](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/comments/519248/) · [more](https://leetcode.com/discuss/post/125218/design-a-vending-machine-by-stefansfan-6m5j/comments/1434949/)

---

Personal practice — adapt freely.
