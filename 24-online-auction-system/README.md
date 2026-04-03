# Online auction system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — online auction](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/online-auction-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/onlineauctionsystem).

**Users**, **auction listings** (`ACTIVE` → `CLOSED`), **bids** with monotonic **minimum next bid**, **highest bid** tracking, **in-user notifications** (outbid, new high bid, seller alert), **keyword / price search**, and **finalize** after end time for winner notification.

---

## 1. Problem statement

1. **Register** users (unique email).
2. **Create auction:** item, description, **starting price**, **duration** (defaults to 24h wall clock via `durationMs`).
3. **Search** auctions by keyword (item + description), optional **min/max** price filter, **`activeOnly`** (default true).
4. **Place bid** while `now < endsAtMs` and status `ACTIVE`; **seller cannot bid** on own listing.
5. **Minimum bid:** strictly greater than current high (or starting price) by **$0.01** granularity in this demo.
6. **Close:** when time elapses, `close()` sets **winner** to current highest bidder; **`finalizeAuction`** notifies winner (idempotent safe to call after close).

**Out of scope:** proxy bidding (max bid), reserve price, anti-sniping extensions, payment escrow, shill detection.

---

## 2. Auction lifecycle

```mermaid
stateDiagram-v2
  [*] --> ACTIVE: createAuction
  ACTIVE --> CLOSED: endsAt reached + maybeClose
  note right of CLOSED: winnerUserId from currentHighestBid
```

---

## 3. Place bid sequence

```mermaid
sequenceDiagram
  participant B as Bidder
  participant S as AuctionSystem
  participant A as AuctionListing
  B->>S: placeBid(auctionId, bidderId, amount)
  S->>S: assert active, not seller, amount >= minBid
  S->>A: append bid, set currentHighestBid
  S->>S: notify previous high bidder outbid
  S->>S: notify bidder leading, notify seller
```

---

## 4. Search flow

```mermaid
flowchart LR
  Q[searchAuctions filters] --> T[activeOnly ? now < endsAt]
  T --> K[keyword in name/description]
  K --> P[minPrice/maxPrice vs high or start]
  P --> L[Listing]
```

---

## 5. Component structure

```mermaid
flowchart TB
  AS[AuctionSystem singleton]
  AS --> U[Map users]
  AS --> A[Map auctions]
  A --> AL[AuctionListing]
  AL --> BIDS[Bid[]]
  AL --> CHB[currentHighestBid]
```

---

## 6. Solution shape

| Piece | Role |
|-------|------|
| `AuctionSystem` | Facade: users, auctions, bids, search, finalize, notifications |
| `User` | `notifications[]`, `addNotification` |
| `AuctionListing` | `isActive`, `close`, bids, winner |
| `Bid` | bidder id + amount |
| `AuctionStatus` | `ACTIVE`, `CLOSED` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class AuctionSystem {
    +createAuction()
    +placeBid()
    +finalizeAuction()
  }
  class AuctionListing
  class Bid
  class User
  AuctionSystem --> AuctionListing
  AuctionListing --> Bid
  AuctionSystem --> User
```

---

## 7. How the JavaScript works

1. **`placeBid`** calls `#maybeClose` indirectly when checking active; expired listings flip to **CLOSED** before rejecting new bids.
2. **Notifications** are **strings** on `User` (interview simplification); production would be typed events + channels.
3. **`finalizeAuction`** requires `!isActive` and **CLOSED** status, then notifies **winner** if any.

---

## 8. Commands

```bash
cd interviews/24-online-auction-system
npm run demo
npm start
```

---

## 9. File reference

| File | Role |
|------|------|
| `AuctionSystem.js` | Core API |
| `entities/User.js`, `Bid.js`, `AuctionListing.js` | Domain |
| `enums/AuctionStatus.js` | Status enum |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 10. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Concurrency** | Optimistic locking on `version` per auction; reject bid if version changed. |
| **Strong consistency** | Single leader + Redis atomic `ZADD` for bid stream; or DB serializable txn. |
| **Money** | Use integer cents; never `float` for currency. |

---

## 11. Talk track (~60s)

“**AuctionSystem** holds users and listings. A listing is **active** until `endsAt`. **Bids** must beat the **current high** by a tick; I **notify** the previous leader, the new leader, and the **seller**. When time’s up, **close** pins the **winner**; **finalize** is the explicit ‘auction settled’ step for UX.”

---

Personal practice — adapt freely.
