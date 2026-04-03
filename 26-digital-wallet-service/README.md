# Digital wallet service — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — digital wallet](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/digital-wallet-service.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/digitalwalletservice).

**Users**, **multi-currency accounts** (`Currency` enum), **`CurrencyConverter`** (static rates vs USD), **deposits**, **P2P transfers** with **FX**, **external withdraw** hook, **payment method links** on user, **append-only transaction history** per account.

---

## 1. Problem statement

1. **Create user** (name, email, password — demo only, not secure).
2. **Create account** per user in a chosen **currency** (validated enum).
3. **Deposit** credits one account; records `DEPOSIT` transaction.
4. **Transfer between users’ accounts:** debit **source** in its currency; if currencies differ, **convert** credit amount via `CurrencyConverter` and record **both** legs (`TRANSFER` on sender, `TRANSFER_IN` on receiver).
5. **Withdraw to external** debits account and logs `WITHDRAW_EXTERNAL` (no real PSP).
6. **Payment methods:** `addPaymentMethod` / `removePaymentMethod` on user (metadata bag for interview).
7. **Statement:** `getStatement` returns sorted transactions for an account with **ownership check**.

**Out of scope:** KYC, fraud scoring, ledger double-entry at scale, holds / pending clearance.

---

## 2. Component structure

```mermaid
flowchart TB
  DWS[DigitalWalletService]
  DWS --> U[Map users]
  DWS --> A[Map accounts]
  DWS --> CC[CurrencyConverter]
  U --> WU[WalletUser accounts + paymentMethods]
  A --> WA[WalletAccount balance + transactions]
```

---

## 3. Transfer with FX

```mermaid
flowchart LR
  T[transferBetweenUsers] --> SAME{Same currency?}
  SAME -->|yes| D1[debit amount / credit amount]
  SAME -->|no| C[CurrencyConverter.convert]
  C --> D2[debit source amount / credit converted]
  D1 --> TX[Write Transaction rows]
  D2 --> TX
```

---

## 4. Sequence: P2P cross-currency

```mermaid
sequenceDiagram
  participant S as Sender
  participant W as DigitalWalletService
  participant F as CurrencyConverter
  participant R as Receiver account
  S->>W: transfer(fromUser, fromAcc, toAcc, amount)
  W->>F: convert if currencies differ
  W->>W: withdraw from fromAcc
  W->>R: deposit converted
  W-->>S: primary + TRANSFER_IN records
```

---

## 5. Solution shape

| Piece | Role |
|-------|------|
| `DigitalWalletService` | Singleton facade |
| `WalletUser` | Profile + `accounts[]` + `paymentMethods[]` |
| `WalletAccount` | `currency`, `balance`, `deposit` / `withdraw`, `transactions[]` |
| `Transaction` | Type, from/to account ids, amount, currency label |
| `CurrencyConverter` | Static cross rates via USD |
| `PaymentMethodLink` | `paymentMethods.js` — kind, label, meta |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class DigitalWalletService {
    +createAccount()
    +transferBetweenUsers()
  }
  class WalletUser
  class WalletAccount
  class Transaction
  class CurrencyConverter
  DigitalWalletService --> WalletUser
  WalletUser --> WalletAccount
  WalletAccount --> Transaction
  DigitalWalletService --> CurrencyConverter
```

---

## 6. How the JavaScript works

1. **Ownership:** `deposit`, `transfer`, `withdrawToExternal`, `getStatement` assert `account.userId` matches acting user where applicable.
2. **FX:** `transferBetweenUsers` sets `currency` string on primary txn to `USD->EUR` style when crossing currencies; receiver gets `TRANSFER_IN` in **their** currency.
3. **Concurrency:** in-memory; production needs **row locks** or **ledger service** with atomic postings.

---

## 7. Commands

```bash
cd interviews/26-digital-wallet-service
npm run demo
npm start
```

---

## 8. File reference

| File | Role |
|------|------|
| `DigitalWalletService.js` | API surface |
| `entities/WalletUser.js`, `WalletAccount.js`, `Transaction.js` | Domain |
| `CurrencyConverter.js` | FX math |
| `enums/Currency.js` | Supported currencies |
| `paymentMethods.js` | `PaymentMethodLink` |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 9. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Money** | Store **minor units** (integer); conversion rounding policy (banker’s). |
| **Idempotency** | Client `Idempotency-Key` per transfer; dedupe table. |
| **Double-entry** | Each user leg mirrored in a journal table for audit. |

---

## 10. Talk track (~60s)

“Users own **wallet accounts** in specific **currencies**. **Deposits** and **withdrawals** mutate balance and **append transactions**. **P2P transfer** debits the sender; if currencies differ I use a **converter** and credit the **converted** amount, logging both sides for statements.”

---

Personal practice — adapt freely.
