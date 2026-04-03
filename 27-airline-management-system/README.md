# Airline management system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — airline](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/airline-management-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/airlinemanagementsystem).

**Aircraft** templates, **flights** with generated **seats**, **search** by route + departure day, **booking** with **seat hold** + **payment stub** (`paymentMeta.ok`), **cancel** releases seat + refund metadata, **baggage** on passenger, **`UserRole`** on passenger entity.

---

## 1. Problem statement

1. **Register passenger** (contact + optional **baggageKg** via `setPassengerBaggage`).
2. **Add flight:** flight number, **source**, **destination**, **departure day** (`YYYY-MM-DD`), **aircraft** (seats generated from aircraft layout).
3. **Search flights** exact match on route + day.
4. **Book seat:** pick **seat number**; seat must be `AVAILABLE`; **payment** is a **mock** object (`paymentMeta.ok` + optional `ref`).
5. On success: seat → `OCCUPIED`, create **Booking** `CONFIRMED` with `pricePaid`.
6. **Cancel booking:** seat → `AVAILABLE`, booking cancelled; return **refund** amount based on `refundMeta.full` (default full fare).

**Out of scope:** GDS (Amadeus), connecting flights, fare families, waitlist, overbooking compensation.

---

## 2. Structure

```mermaid
flowchart TB
  AMS[AirlineManagementSystem]
  AMS --> F[Map flights]
  AMS --> P[Map passengers]
  AMS --> B[Map bookings]
  F --> FL[Flight + FlightSeat[]]
  FL --> SS[SeatStatus AVAILABLE/OCCUPIED]
```

---

## 3. Book seat sequence

```mermaid
sequenceDiagram
  participant P as Passenger
  participant A as AirlineManagementSystem
  participant F as Flight
  participant S as Seat
  P->>A: bookSeat(passengerId, flightId, seatNo, paymentMeta)
  A->>S: assert AVAILABLE
  A->>A: assert paymentMeta.ok
  A->>S: OCCUPIED
  A->>A: create Booking CONFIRMED
```

---

## 4. Cancel flow

```mermaid
flowchart LR
  CB[cancelBooking] --> SEAT[Seat AVAILABLE]
  CB --> ST[Booking cancelled]
  CB --> RF[refund per refundMeta]
```

---

## 5. Solution shape

| Piece | Role |
|-------|------|
| `AirlineManagementSystem` | Singleton facade |
| `Aircraft` | Seat layout input for `Flight` construction |
| `Flight` | Route, day, `seats[]` |
| `FlightSeat` | `seatNumber`, `price`, `SeatStatus` |
| `Passenger` | Profile + `baggageKg` + `UserRole` |
| `Booking` | Links passenger, flight, seat, `BookingStatus` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class AirlineManagementSystem {
    +bookSeat()
    +cancelBooking()
  }
  class Flight
  class FlightSeat
  class Passenger
  class Booking
  AirlineManagementSystem --> Flight
  Flight --> FlightSeat
  AirlineManagementSystem --> Passenger
  AirlineManagementSystem --> Booking
```

---

## 6. How the JavaScript works

1. **`bookSeat`** finds seat by `seatNumber` on the flight; no partial multi-seat atomicity in this LLD (could wrap in one method with loop + rollback).
2. **Payment** is intentionally **thin**—interviewer can replace with **payment gateway** + **idempotency key**.
3. **`cancelBooking`** uses `refundMeta?.full !== false` to default to full refund.

---

## 7. Commands

```bash
cd interviews/27-airline-management-system
npm run demo
npm start
```

---

## 8. File reference

| File | Role |
|------|------|
| `AirlineManagementSystem.js` | API |
| `entities/Aircraft.js`, `Flight.js`, `FlightSeat.js` | Inventory |
| `entities/Passenger.js`, `Booking.js` | Pax + PNR-like record |
| `enums/SeatStatus.js`, `BookingStatus.js`, `UserRole.js` | Enums |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 9. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Concurrency** | `SELECT … FOR UPDATE` on seat row; or optimistic version on seat. |
| **Inventory** | Separate **inventory service** with hold TTL (15 min) before confirm. |
| **Pricing** | Cabin + fare bucket; this code uses per-seat **static** price on `FlightSeat`. |

---

## 10. Talk track (~60s)

“A **flight** owns a list of **seats** with status. **Booking** is: find seat, verify **payment stub**, flip seat to **occupied**, record **booking**. **Cancel** reverses seat to **available** and returns a **refund** policy from metadata. **Passengers** can carry **baggage** weight for check-in extensions.”

---

Personal practice — adapt freely.
