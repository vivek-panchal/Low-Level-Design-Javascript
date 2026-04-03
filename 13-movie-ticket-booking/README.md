# Movie Ticket Booking (BookMyShow-style) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — Movie Ticket Booking System](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/movie-ticket-booking-system.md), ported from the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/movieticketbookingsystem).

Additional reading:

- [Medium — BookMyShow LLD](https://dev-shivansh95.medium.com/low-level-design-for-bookmyshow-8db8465e560a)

---

## 1. Problem statement

1. Catalog: cities, cinemas, screens, seats (with **type** and price), movies, **shows** (movie + screen + time + **pricing strategy**).
2. Users search shows by movie title and city; pick seats; **pay**; booking **confirms** seats as booked.
3. **Seat locking** during checkout with timeout release (Java reference uses a short timer).
4. **Observer** on movie for “release / available for booking” style notifications.
5. **Strategies:** pricing (e.g. sum of seat type prices), payment (credit card stub).
6. Concurrency: Java uses `synchronized` and scheduled unlock; Node here is single-threaded; design notes describe scaling with DB row locks / distributed locks in production.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Catalog:** Cities → cinemas → screens → seats; **shows** bind movie + screen + time + **pricing strategy**.
- **Booking pipeline:** Lock seats → **price** seats via strategy → **pay** via payment strategy → confirm **BOOKED** → release locks.
- **Strategies:** **Pricing** (sum of seat-type prices, etc.) and **payment** (card stub); **SeatLockManager** holds seats during checkout then clears after pay or timeout.

### Flow — book tickets

```mermaid
sequenceDiagram
  participant U as User
  participant S as MovieBookingService
  participant L as SeatLockManager
  participant P as Payment
  U->>S: bookTickets show + seats
  S->>L: lock seats
  L-->>S: ok
  S->>P: pay total
  P-->>S: SUCCESS
  S->>S: confirm BOOKED + unlock
```

### Structure

```mermaid
flowchart TB
  M[MovieBookingService] --> R[Registry: cities, cinemas, shows]
  M --> BM[BookingManager]
  BM --> SL[SeatLockManager]
  BM --> Pay[PaymentStrategy]
  R --> Show[Show + PricingStrategy]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `City`, `Cinema`, `Screen`, `Seat` | Venue layout; `Seat` has `SeatType` (price) and `SeatStatus` |
| `Movie` | Title, duration; observer list + `notifyObservers` |
| `Show` | Movie, screen, start time, `pricingStrategy` |
| `User`, `Payment`, `Booking` + `BookingBuilder` | User identity; payment record; booking aggregates seats + total |
| `weekdayPricingStrategy` | `calculatePrice(seats)` = sum of `seat.type.price` |
| `createCreditCardPaymentStrategy` | Returns `Payment` with SUCCESS/FAILURE (`failureRate` option; demo uses `0`) |
| `UserObserver` | Prints notification when movie notifies |
| `SeatLockManager` | Lock → LOCKED; timeout or post-booking unlock |
| `BookingManager` | Lock → price → pay; on failure unlocks seats (improvement over silent failure in naive flows) |
| `MovieBookingService` | Singleton: catalog, `findShows`, `bookTickets`, `shutdown` |
| `seed.js` | Same catalog as Java `MovieBookingDemo` |
| `demo.mjs` | Scripted walkthrough |
| `index.js` | REPL |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class BookingService {
    +bookSeats()
  }
  class MovieShow {
    +seats
  }
  class Seat {
    +status
  }
  class Booking
  class PaymentStrategy
  BookingService --> MovieShow
  MovieShow --> Seat
  BookingService --> Booking
  BookingService --> PaymentStrategy
```

---

## 4. How it works

- **Booking:** All requested seats must be `AVAILABLE`; they become `LOCKED`, payment runs, then seats become `BOOKED` and locks are cleared from the tracking map (same spirit as the Java demo).
- **Search:** Iterates `shows`, matches movie title and resolves cinema via `screens.includes(show.screen)` to read city name (same limitation as the Java “traverse cinemas” approach).
- **Shared screen / multiple shows:** The reference demo reuses one `Screen` for two shows; seat state is shared (simplified model; production would use per-show seat inventory).

---

## 5. Commands

```bash
cd interviews/13-movie-ticket-booking
node index.js
# or
npm start
npm run demo
```

REPL: run `seed`, then `adduser`, `search Avengers: Endgame|New York`, `book <userId> <showId> <seatIds...>`, etc. Type `h` for help.

---

## 6. File reference

| File | Role |
|------|------|
| `enums/SeatStatus.js`, `SeatType.js`, `PaymentStatus.js` | Status / type / payment constants |
| `entities/*` | Domain models |
| `observer/UserObserver.js` | Observer subscriber |
| `strategy/pricing/weekdayPricingStrategy.js` | Pricing strategy |
| `strategy/payment/creditCardPaymentStrategy.js` | Payment strategy factory |
| `SeatLockManager.js` | Temporary locks + timeout |
| `BookingManager.js` | Booking orchestration |
| `MovieBookingService.js` | Singleton facade |
| `seed.js` | Demo catalog |
| `demo.mjs` | Scripted demo |
| `index.js` | REPL |
| `package.json` | ESM + scripts |

---

## 7. Interviewer notes

- **Idempotency / double submit:** Production needs idempotent booking keys and stronger seat holds (Redis lock, DB `SELECT FOR UPDATE`).
- **Payment failure:** This `BookingManager` unlocks seats when payment fails so seats do not stay locked until timeout only.

---

Personal practice — adapt freely.
