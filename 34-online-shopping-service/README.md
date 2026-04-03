# Online shopping service (Amazon-like) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — online shopping](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/online-shopping-service.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/onlineshoppingservice).

**Users** with **ShoppingCart**, **products** with **inventory**, **search**, **checkout** with **CreditCardPayment** mock (`last4` required), **orders** **PENDING→PAID** then **ship**; inventory **reserved on successful payment** only (cart does not decrement stock).

---

## 1. Diagrams

```mermaid
sequenceDiagram
  participant U as User
  participant S as OnlineShoppingService
  U->>S: addToCart
  U->>S: checkout
  S->>S: payment.pay
  S->>S: product.reserve per line
  S-->>U: Order PAID
```

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class OnlineShoppingService {
    +addToCart()
    +checkout()
    +searchProducts()
  }
  class User {
    +ShoppingCart cart
  }
  class Product {
    +price quantity
    +reserve()
  }
  class Order {
    +items total status
  }
  class CreditCardPayment {
    +pay()
  }
  OnlineShoppingService --> User
  OnlineShoppingService --> Product
  OnlineShoppingService --> Order
  OnlineShoppingService --> CreditCardPayment
```

---

## 2. Commands

```bash
cd interviews/34-online-shopping-service
npm run demo
npm start
```

---

## 3. File reference

| File | Role |
|------|------|
| `OnlineShoppingService.js` | Facade |
| `entities/User.js` (has `ShoppingCart`) | Cart embedded |
| `payment/CreditCardPayment.js` | Strategy stub |
| `enums/OrderStatus.js` | Order lifecycle |

---

## 4. Talk track (~60s)

“**Cart** is per user with **line snapshots** of **price** at add time. **Checkout** runs **payment** first, then **decrements inventory** per line—avoid paying for **OOS**. **Shipping** is a separate transition on **Order**. Swap **Payment** for **PayPal**, **wallet**, etc.”

---

Personal practice — adapt freely.
