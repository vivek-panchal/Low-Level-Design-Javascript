# Concert ticket booking system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — concert tickets](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/concert-ticket-booking-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/concertticketbookingsystem).

**Concerts** with **typed seats** (regular / premium / VIP) generated in rows, **search**, **multi-seat booking** behind a **payment gate** (`payment.success`), **email confirmation** stub, **waitlist** when **sold out**, **cancel** releases seats and **FIFO pops** waitlist.

---

## 1. Problem statement

1. **Register user** (name, email).
2. **Add concert:** artist, venue, `dateTimeIso`; seeds **three rows** (R/P/V) with fixed seat counts and prices in this demo (`addSeatRow` per type).
3. **Search** concerts by optional **artist**, **venue** substring, **`datePrefix`** on ISO string.
4. **Book:** pass **multiple seat ids**; every seat must be `AVAILABLE`; **payment** object must `{ success: true }`; seats → `BOOKED`; create `TicketBooking` with **total** + **confirmationCode**; `sendConfirmation` returns channel stub.
5. **Sold out:** `Concert.soldOut()` when no available seats; then **`joinWaitlist`** queues **userId** FIFO per concert (no duplicate).
6. **Cancel booking:** seats back to `AVAILABLE`, booking cancelled, **`#promoteWaitlist`** shifts queue head (notification left as extension).

**Out of scope:** dynamic pricing, transferable tickets, seat maps UI, payment provider integration, fraud.

---

## 2. Seat inventory

```mermaid
flowchart TB
  C[Concert] --> S[seats array]
  S --> ST[SeatType REGULAR PREMIUM VIP]
  S --> SS[SeatStatus AVAILABLE BOOKED]
```

---

## 3. Book multiple seats

```mermaid
sequenceDiagram
  participant U as User
  participant SYS as ConcertTicketBookingSystem
  participant C as Concert
  U->>SYS: bookTickets(userId, concertId, seatIds[], payment)
  SYS->>SYS: assert payment.success
  loop each seatId
    SYS->>C: find seat AVAILABLE
    SYS->>C: mark BOOKED
  end
  SYS->>SYS: create TicketBooking + confirmation
  SYS-->>U: sendConfirmation email
```

---

## 4. Waitlist + cancel

```mermaid
flowchart LR
  SO[soldOut] --> WL[joinWaitlist FIFO per concertId]
  CAN[cancelBooking] --> REL[seats AVAILABLE]
  REL --> POP[shift waitlist head]
```

---

## 5. Component structure

```mermaid
flowchart TB
  CTB[ConcertTicketBookingSystem]
  CTB --> US[users]
  CTB --> CS[concerts]
  CTB --> BK[bookings]
  CTB --> WL[waitlists Map concertId to userId[]]
```

---

## 6. Solution shape

| Piece | Role |
|-------|------|
| `ConcertTicketBookingSystem` | Singleton facade |
| `Concert` | `addSeatRow`, `soldOut`, `seats` |
| `ConcertSeat` | id, type, price, status |
| `TicketBooking` | user, concert, seat ids, total, confirmation |
| `ConcertUser` | identity |
| `SeatType`, `SeatStatus`, `BookingStatus` | Enums |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class ConcertTicketBookingSystem {
    +bookTickets()
    +joinWaitlist()
    +cancelBooking()
  }
  class Concert
  class ConcertSeat
  class TicketBooking
  class ConcertUser
  ConcertTicketBookingSystem --> Concert
  Concert --> ConcertSeat
  ConcertTicketBookingSystem --> TicketBooking
  ConcertTicketBookingSystem --> ConcertUser
```

---

## 7. How the JavaScript works

1. **Atomicity:** multi-seat book **validates all** before mutating; if any seat bad, throws before writes (no partial in happy path; still not transactional across failures mid-loop—interview talking point).
2. **Waitlist:** only allowed when `soldOut()` is true.
3. **`#promoteWaitlist`** does **FIFO `shift`**; real system would **notify** next user with **time-limited offer**.

---

## 8. Commands

```bash
cd interviews/30-concert-ticket-booking-system
npm run demo
npm start
```

---

## 9. File reference

| File | Role |
|------|------|
| `ConcertTicketBookingSystem.js` | API + waitlist |
| `entities/Concert.js`, `ConcertSeat.js`, `TicketBooking.js`, `ConcertUser.js` | Domain |
| `enums/*.js` | Types + status |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 10. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Hot inventory** | Redis `DECR` per seat bucket or DB `UPDATE … WHERE status=AVAILABLE RETURNING`. |
| **Fairness** | Virtual waiting room; queue tokens before seat selection. |
| **Cancel** | Auto-offer to waitlist with **TTL** and rollback if unpaid. |

---

## 11. Talk track (~60s)

“A **concert** owns **typed seats** with status. **Booking** checks **payment**, then marks **each** selected seat **booked** and issues a **confirmation**. If the show is **sold out**, users join a **FIFO waitlist**. **Cancel** frees seats and **advances** the waitlist head for a downstream notify-and-pay flow.”

---

Personal practice — adapt freely.
