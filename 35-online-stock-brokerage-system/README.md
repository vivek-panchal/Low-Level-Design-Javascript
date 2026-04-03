# Online stock brokerage system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — stock brokerage](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/online-stock-brokerage-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/onlinestockbrokeragesystem).

**Accounts** with **cash balance**, **Portfolio** (symbol → qty), **stocks** with **live-updatable quote**, **limit BUY/SELL** orders executed **immediately** if market price is **marketable** (buy: `price ≤ limit`, sell: `price ≥ limit`), else left **PENDING** (no order book matching loop in this LLD).

---

## 1. Diagrams

```mermaid
flowchart TB
  B[StockBrokerService]
  B --> A[Accounts]
  B --> P[Portfolios]
  B --> S[Stocks quotes]
  B --> O[Orders]
```

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class StockBrokerService {
    +placeBuyOrder()
    +placeSellOrder()
    +updateQuote()
  }
  class Account {
    +balance
    +deposit() withdraw()
  }
  class Portfolio {
    +holdings
  }
  class Stock {
    +symbol price
  }
  class Order {
    +side qty limitPrice status
  }
  StockBrokerService --> Account
  StockBrokerService --> Portfolio
  StockBrokerService --> Stock
  StockBrokerService --> Order
```

---

## 2. Commands

```bash
cd interviews/35-online-stock-brokerage-system
npm run demo
npm start
```

---

## 3. File reference

| File | Role |
|------|------|
| `StockBrokerService.js` | Facade, `tryExecute` |
| `entities/Account.js`, `Portfolio.js`, `Stock.js`, `Order.js` | Domain |
| `enums/OrderStatus.js` | PENDING / EXECUTED / REJECTED |

---

## 4. Talk track (~60s)

“**Account** holds **cash**; **Portfolio** holds **positions**. **Orders** are **limit** priced: a **buy** fills if the **market quote** is **at or below** my limit; **sell** fills if market is **at or above**. Insufficient **cash** or **shares** → **REJECTED**. This demo **doesn’t** queue resting orders—a full system adds an **order book** and **matching engine**.”

---

Personal practice — adapt freely.
