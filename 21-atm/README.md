# ATM system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — ATM](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/atm.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/atm).

In-memory **bank**, **card registry**, **state machine** (idle → card inserted → authenticated), **chain-of-responsibility** cash dispenser with **bounded note search** (not only greedy), and **compensating deposit** if physical dispense fails after ledger withdraw.

---

## 1. Problem statement

1. **Balance inquiry**, **cash withdrawal**, **cash deposit** (ledger credit; physical cash loading into the ATM is out of scope here, matching many reference designs).
2. Authenticate with **card number + PIN**.
3. **BankingService** validates accounts and moves money (stand-in for host / core banking).
4. **CashDispenser** dispenses **integer dollar** amounts from **$100 / $50 / $20** cassettes with **finite** counts.
5. **Consistency:** **withdraw on ledger first**, then **dispense**; if dispense fails, **credit the account back** (compensating transaction).
6. **Session UX:** after one successful operation from **Authenticated**, the card is **ejected** and state returns to **Idle** (same spirit as the Java reference demo).

**Out of scope:** PIN encryption, HSM, ISO-8583 host protocol, multi-currency, receipt printer, camera fraud detection.

---

## 2. Detailed approach & diagrams

### Core ideas

- **Separation:** `BankService` owns **balances**; `CashDispenser` owns **physical note inventory**; `AtmService` + **states** orchestrate legal transitions.
- **State pattern:** invalid actions in the wrong phase return structured errors instead of corrupting session.
- **Dispense chain:** each denomination is a link; **search** tries combinations so amounts like **$130** work with **50 + 50 + 20 + …**, not only naive greedy failure.

### State machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> HasCard: insertCard(valid)
  HasCard --> Authenticated: enterPin(ok)
  HasCard --> Idle: enterPin(bad) / eject
  Authenticated --> Idle: operation done / eject
```

### Withdraw sequence (with compensation)

```mermaid
sequenceDiagram
  participant U as User
  participant A as AtmService
  participant B as BankService
  participant D as CashDispenser
  U->>A: selectOperation(WITHDRAW, amount)
  A->>D: canDispenseCash(amount)
  alt cannot dispense
    A-->>U: reject (ATM empty)
  end
  A->>B: getBalance sanity check
  A->>B: withdrawMoney(card, amount)
  A->>D: dispenseCash(amount)
  alt dispense throws
    A->>B: depositMoney(card, amount)
    A-->>U: error + re-credited
  else ok
    A-->>U: breakdown + eject
  end
```

### Deposit path (ledger only)

```mermaid
flowchart LR
  AUTH[Authenticated] --> DEP[depositMoney on BankService]
  DEP --> EJ[Eject to Idle]
```

### Component structure

```mermaid
flowchart TB
  AS[AtmService]
  AS --> BS[BankService]
  AS --> CD[CashDispenser]
  CD --> CH[DispenseChain 100→50→20]
  AS --> ST[atmStates.js]
  ST --> I[IdleState]
  ST --> H[HasCardState]
  ST --> AU[AuthenticatedState]
```

### Chain of responsibility (cash)

```mermaid
flowchart LR
  N100[$100 cassette] --> N50[$50 cassette]
  N50 --> N20[$20 cassette]
  N100 -.->|try use k notes| S[Search plan for amount]
  N50 -.-> S
  N20 -.-> S
```

---

## 3. Solution shape

| Piece | Role |
|-------|------|
| `AtmService` | Singleton facade, cassette wiring, session, `seedDemoData` |
| `BankService` | Accounts, cards, `card → account`, authenticate, balance, withdraw, deposit |
| `Account` / `Card` | Domain |
| `DispenseChain` | CoR + backtracking search for feasible bill mix |
| `CashDispenser` | `canDispenseCash` / `dispenseCash` |
| `IdleState`, `HasCardState`, `AuthenticatedState` | State pattern in `state/atmStates.js` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class AtmService {
    +insertCard()
    +enterPin()
    +selectOperation()
  }
  class BankService
  class CashDispenser
  class DispenseChain
  class AtmState
  class Account
  class Card
  AtmService --> BankService
  AtmService --> CashDispenser
  CashDispenser --> DispenseChain
  AtmService --> AtmState
  BankService --> Account
  BankService --> Card
```

---

## 4. How the JavaScript works

1. **`getInstance`** builds dispenser chain: **10×100, 20×50, 30×20** (tweakable).
2. **`insertCard`**: `IdleState` loads card from `BankService`; unknown card → error without changing state.
3. **`enterPin`**: `HasCardState` verifies PIN; failure **ejects** session to `Idle`.
4. **`selectOperation`**: `AuthenticatedState` runs one op, then **clears card** and returns to `Idle`.
5. **Withdraw** path enforces **integer dollars**, **ATM canDispense**, **account balance**, then **debit → dispense → compensate on failure**.

---

## 5. Commands

```bash
cd interviews/21-atm
npm run demo
npm start
```

After **`seed`** in the REPL: card **`1234-5678-9012-3456`**, PIN **`1234`**.

---

## 6. What you will see

### `npm run demo`

- Balance inquiry on seeded account.
- Withdraw **$130** with a **mixed** note breakdown (search, not greedy-only).
- Deposit on second demo card.

### `npm start`

- `seed`, `insert`, `pin`, `balance`, `withdraw`, `deposit`, `eject`, `cassette`, `reset`.

---

## 7. File reference

| File | Role |
|------|------|
| `AtmService.js` | Facade |
| `entities/BankService.js` | Core banking API |
| `entities/Account.js`, `Card.js` | Domain |
| `entities/CashDispenser.js` | Dispenser facade |
| `dispenser/DispenseChain.js` | Note chain + search |
| `state/atmStates.js` | All ATM states |
| `enums/OperationType.js` | `CHECK_BALANCE`, `WITHDRAW_CASH`, `DEPOSIT_CASH` |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 8. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Concurrency** | JS single-threaded; production: **serialize** per ATM or use **DB transaction** + idempotent txn id. |
| **Greedy vs search** | Greedy can wrongly reject feasible amounts; this repo **searches** combinations. |
| **Deposit physical cash** | Extend: cassette **load** transaction + dual control; not modeled here. |
| **Security** | PIN never logged; HSM / offline PIN in real ATMs. |

---

## 9. Talk track (~60s)

“I split **core banking** from **cash hardware**. The ATM is a **state machine**: idle, card inserted, authenticated. **Withdraw** debits the **account first**, then **dispenses** bills through a **chain of responsibility** with a **search** so mixed denominations work. If the dispenser fails, I **credit the account back**. **Deposits** update the ledger only in this LLD scope.”

---

Personal practice — adapt freely.
