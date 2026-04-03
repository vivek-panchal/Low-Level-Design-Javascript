# Restaurant management system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — restaurant](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/restaurant-management-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/restaurantmanagementsystem).

**Menu** items, **orders** with **line totals** and **`OrderStatus`**, **table reservations**, **payments** (`PaymentMethod` / `PaymentStatus`) with simple **card validation** mock, **staff**, **ingredient inventory**, **kitchen + staff notify** log, **sales report** from completed payments.

---

## 1. Problem statement

1. **Menu:** add items; `getMenu` returns only **available** items.
2. **Orders:** `placeOrder` with `{ menuItemId, qty }[]`; validates items exist and available; computes **total** from line prices; notifies **kitchen**.
3. **Status:** `updateOrderStatus` mutates `OrderStatus` and **staff** log.
4. **Reservations:** `makeReservation` stores party + time (no table assignment algorithm in this LLD).
5. **Payment:** `processPayment` creates `PaymentRecord`; **credit card** fails if `meta.last4` missing; success sets order to **`COMPLETED`**.
6. **Inventory:** `stockIngredient` / `useIngredient` with **insufficient** guard.
7. **Sales report:** sum **completed** payment amounts + count.

**Out of scope:** POS hardware, delivery dispatch, loyalty, kitchen display real-time UI.

---

## 2. Component structure

```mermaid
flowchart TB
  RS[RestaurantService]
  RS --> MENU[menu Map]
  RS --> ORD[orders Map]
  RS --> RES[reservations Map]
  RS --> PAY[payments Map]
  RS --> STF[staff Map]
  RS --> INV[inventory Map]
  RS --> LOG[kitchenLog array]
```

---

## 3. Order → kitchen → pay

```mermaid
sequenceDiagram
  participant C as Customer
  participant R as RestaurantService
  participant K as kitchenLog
  C->>R: placeOrder(line items)
  R->>R: validate menu + availability
  R->>K: notifyKitchen New order
  R->>R: updateOrderStatus(PREPARING / READY)
  C->>R: processPayment(orderId, method, meta)
  R->>R: PaymentRecord COMPLETED or FAILED
  alt COMPLETED
    R->>R: order COMPLETED
  end
```

---

## 4. Payment decision (mock)

```mermaid
flowchart LR
  PM{PaymentMethod} -->|CREDIT_CARD| L4{meta.last4?}
  L4 -->|no| FAIL[FAILED]
  L4 -->|yes| OK[COMPLETED]
  PM -->|else| OK
```

---

## 5. Solution shape

| Piece | Role |
|-------|------|
| `RestaurantService` | Singleton facade |
| `MenuItem` | name, description, price, `available` |
| `Order` | line items, `status`, `total` |
| `TableReservation` | customer, party, time |
| `PaymentRecord` | order link, amount, method, status |
| `Staff`, `Ingredient` | HR + inventory |
| `OrderStatus`, `PaymentMethod`, `PaymentStatus` | Enums |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class RestaurantService {
    +placeOrder()
    +processPayment()
  }
  class Order
  class MenuItem
  class PaymentRecord
  class TableReservation
  RestaurantService --> Order
  RestaurantService --> MenuItem
  RestaurantService --> PaymentRecord
  RestaurantService --> TableReservation
```

---

## 6. How the JavaScript works

1. **`placeOrder`** builds snapshot line items (price frozen at order time).
2. **`notifyKitchen` / `notifyStaff`** append to shared **`kitchenLog`** (demo observability).
3. **`salesReport`** iterates payments filtering `COMPLETED`.

---

## 7. Commands

```bash
cd interviews/29-restaurant-management-system
npm run demo
npm start
```

---

## 8. File reference

| File | Role |
|------|------|
| `RestaurantService.js` | Core API |
| `entities/*.js` | Domain |
| `enums/*.js` | Status / method enums |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 9. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Table assignment** | Greedy fit by party size + reservation time windows. |
| **Kitchen** | Queue priority (delivery vs dine-in); expo coordinator state machine. |
| **Payments** | Idempotent charge per `orderId`; webhook reconciliation. |

---

## 10. Talk track (~60s)

“I keep **menu**, **orders**, and **payments** separate. **Orders** snapshot **prices** at creation and ping a **kitchen log**. **Payments** are a small **state machine**: card payments need mock **metadata** or they **fail**; success **completes** the order. **Inventory** is decremented explicitly when dishes consume ingredients.”

---

Personal practice — adapt freely.
