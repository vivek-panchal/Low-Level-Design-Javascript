# Car rental system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — car rental](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/car-rental-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/carrentalsystem).

**Inventory**, **customers**, **reservations** with **inclusive date ranges**, **overlap detection** for concurrent booking safety, **modify** / **cancel** with **Strategy** payment processors (**credit card** vs **PayPal** mock), and **car status** refresh (`AVAILABLE` vs `RESERVED`) from active reservations.

---

## 1. Problem statement

1. Browse / search cars by **type**, **price band**, and **availability** for a date range.
2. **Car:** make, model, year, plate, **price per day**, **status** (derived from reservations in this model).
3. **Reservations:** create, **modify** dates, **cancel**; only **ACTIVE** reservations block the calendar.
4. **Availability:** two inclusive ranges **[start1, end1]** and **[start2, end2]** conflict iff `start1 <= end2 && start2 <= end1`.
5. **Customer:** name, contact, **driver license**.
6. **Payment:** swappable processors (`cc`, `paypal`) with **pay** / **refund** for modify flows.
7. **Modify saga (simplified):** charge **new** total first, then **refund** old total—avoids “free extension” if new payment fails.

**Out of scope:** damage reports, mileage limits, multi-location one-way fees, insurance products.

---

## 2. Availability rule

Two ranges **[start1, end1]** and **[start2, end2]** (inclusive `YYYY-MM-DD`) conflict iff:

`start1 <= end2 && start2 <= end1`

```mermaid
flowchart LR
  Q[searchAvailableCars] --> F[Filter by type / price]
  F --> O[Exclude cars with overlapping ACTIVE reservation]
  O --> R[Return snapshot DTOs]
```

---

## 3. Reservation lifecycle

```mermaid
stateDiagram-v2
  [*] --> ACTIVE: createReservation paid
  ACTIVE --> CANCELLED: cancel + refund path
  ACTIVE --> ACTIVE: modify dates after pay/refund
```

---

## 4. Create vs modify (payments)

```mermaid
sequenceDiagram
  participant C as Customer
  participant S as CarRentalService
  participant P as PaymentProcessor
  C->>S: createReservation(..., cc, meta)
  S->>S: overlap check
  S->>P: pay(total)
  P-->>S: success + reference
  S->>S: save reservation, refresh car status
  Note over C,S: Modify: pay(newTotal) then refund(oldTotal)
```

---

## 5. Component structure

```mermaid
flowchart TB
  RS[CarRentalService]
  RS --> CR[CarRepository]
  RS --> CU[CustomerRepository]
  RS --> RR[ReservationRepository]
  RS --> P1[CreditCardPaymentProcessor]
  RS --> P2[PayPalPaymentProcessor]
  RS --> DR[dateRange util]
```

---

## 6. Solution shape

| Piece | Role |
|-------|------|
| `CarRentalService` | Facade: search, reserve, modify, cancel, status refresh |
| `CarRepository` / `CustomerRepository` / `ReservationRepository` | Singleton repos |
| `Car`, `Customer`, `Reservation` | Domain |
| `payment/*` | Strategy: `pay` / `refund` |
| `util/dateRange.js` | Parse days, overlap, inclusive day count |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class CarRentalService {
    +searchAvailableCars()
    +createReservation()
  }
  class CarRepository
  class ReservationRepository
  class CustomerRepository
  class PaymentProcessor
  CarRentalService --> CarRepository
  CarRentalService --> ReservationRepository
  CarRentalService --> CustomerRepository
  CarRentalService --> PaymentProcessor
```

---

## 7. How the JavaScript works

1. **`searchAvailableCars`** parses `start`/`end`, filters cars with `#hasOverlap(carId, …, excludeResId=null)`.
2. **`createReservation`** validates overlap, computes `daysInclusive * pricePerDay`, **charges**, then saves `Reservation` with payment reference.
3. **`modifyReservation`** temporarily excludes current reservation from overlap check, **pays new total**, **refunds old**, updates dates and totals, refreshes car status.
4. **`#refreshCarStatus`** sets car to `RESERVED` if any **ACTIVE** reservation exists, else `AVAILABLE`.

---

## 8. Commands

```bash
cd interviews/23-car-rental-system
npm run demo
npm start
```

---

## 9. File reference

| File | Role |
|------|------|
| `CarRentalService.js` | Facade |
| `entities/Car.js`, `Customer.js`, `Reservation.js` | Domain |
| `repository/*.js` | Persistence |
| `payment/*` | Strategy processors |
| `util/dateRange.js` | Dates + overlap |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 10. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **DB** | Unique constraint tricky for ranges—use exclusion constraint (Postgres) or transactional check + serializable isolation. |
| **Pricing** | Weekend multiplier, dynamic pricing service. |
| **Fleet** | Same “car type” bucket with **any available vehicle** assignment at pickup. |

---

## 11. Talk track (~60s)

“Cars are in **repositories**. **Availability** is **interval overlap** on **active** reservations only. **Booking** is **pay-then-book**; **modify** charges the **new** trip first then **refunds** the old so we never extend for free. **Payment** is a **strategy** so we can plug Stripe or PayPal.”

---

Personal practice — adapt freely.
