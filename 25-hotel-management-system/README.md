# Hotel management system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — hotel](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/hotel-management-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/hotelmanagementsystem).

**Guests**, **rooms** (`RoomType`, `RoomStatus`), **reservations** with **date overlap** checks, **Strategy** payments (`cash` / `cc` / `online`), **check-in** / **check-out**, **cancel**, and **occupancy report**.

---

## 1. Problem statement

1. **Add guest** and **add room** (type + price per night).
2. **Book room:** guest + room + **check-in / check-out** calendar days; reject if **confirmed** reservation overlaps same room.
3. **Total:** **nights inclusive** × `pricePerNight`; stored on `Reservation.totalAmount`.
4. **Payment:** `processPayment(reservationId, methodKey, meta)` uses **Strategy** map (`cash`, `cc`, `online`); only **CONFIRMED** reservations pay.
5. **Check-in:** room → `OCCUPIED`. **Check-out:** room → `AVAILABLE`, reservation → `COMPLETED`.
6. **Cancel:** reservation → `CANCELLED`; if room was `BOOKED`, return to `AVAILABLE`.
7. **Report:** count rooms by status + number of active (confirmed) reservations.

**Out of scope:** housekeeping schedules, dynamic pricing, channel managers (Booking.com), waitlists.

---

## 2. Reservation vs room status

```mermaid
flowchart TB
  BOOK[bookRoom] --> RS[Reservation CONFIRMED]
  BOOK --> RM[Room BOOKED]
  CI[checkIn] --> OCC[Room OCCUPIED]
  CO[checkOut] --> AV[Room AVAILABLE]
  CO --> CMP[Reservation COMPLETED]
  CAN[cancelReservation] --> CANR[Reservation CANCELLED]
  CAN --> AV2[Room AVAILABLE if was BOOKED]
```

---

## 3. Overlap check

```mermaid
flowchart LR
  NEW[New stay checkIn-checkOut] --> R[rangesOverlap with each CONFIRMED same roomId]
  R -->|any true| REJ[Reject booking]
  R -->|all false| OK[Create reservation]
```

Uses `util/dates.js`: `parseDay`, `rangesOverlap`, `nightsInclusive`.

---

## 4. Payment strategy

```mermaid
classDiagram
  class PaymentStrategy {
    pay(amount, meta)
  }
  class CashPayment
  class CreditCardPayment
  class OnlinePayment
  PaymentStrategy <|-- CashPayment
  PaymentStrategy <|-- CreditCardPayment
  PaymentStrategy <|-- OnlinePayment
```

---

## 5. Sequence: book → pay → stay

```mermaid
sequenceDiagram
  participant G as Guest
  participant H as HotelManagementSystem
  participant R as Room
  G->>H: bookRoom(guestId, roomId, ci, co)
  H->>H: overlap check
  H->>R: status BOOKED
  G->>H: processPayment(resId, cc, meta)
  H->>H: Strategy.pay
  G->>H: checkIn(resId)
  H->>R: OCCUPIED
  G->>H: checkOut(resId)
  H->>R: AVAILABLE
```

---

## 6. Solution shape

| Piece | Role |
|-------|------|
| `HotelManagementSystem` | Singleton facade |
| `Guest`, `Room`, `Reservation` | Domain |
| `RoomStatus`, `ReservationStatus` | Enums |
| `payment/PaymentStrategy.js` | `CashPayment`, `CreditCardPayment`, `OnlinePayment` |
| `util/dates.js` | Parsing + overlap + night count |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class HotelManagementSystem {
    +bookRoom()
    +checkIn()
    +checkOut()
  }
  class Guest
  class Room
  class Reservation
  class PaymentStrategy
  HotelManagementSystem --> Guest
  HotelManagementSystem --> Room
  HotelManagementSystem --> Reservation
  HotelManagementSystem --> PaymentStrategy
```

---

## 7. Commands

```bash
cd interviews/25-hotel-management-system
npm run demo
npm start
```

---

## 8. File reference

| File | Role |
|------|------|
| `HotelManagementSystem.js` | All operations |
| `entities/*.js` | Domain |
| `enums/*.js` | Status enums |
| `payment/PaymentStrategy.js` | Strategy implementations |
| `util/dates.js` | Date helpers |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 9. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **DB** | Exclusion constraint on `tsrange` per `room_id` for confirmed bookings. |
| **Overbooking** | Airline-style yield vs strict inventory—policy layer. |
| **Payment before book** | This sample charges after booking; production often **authorize** at book, **capture** at check-in. |

---

## 10. Talk track (~60s)

“I model **rooms** and **guests**, and **reservations** with **inclusive** stay dates. **Booking** fails on **range overlap** with any **confirmed** stay for that room. **Payment** is a **strategy** object per method. **Check-in/out** drives **room status** and completes the reservation lifecycle; **cancel** frees a **booked** room.”

---

Personal practice — adapt freely.
