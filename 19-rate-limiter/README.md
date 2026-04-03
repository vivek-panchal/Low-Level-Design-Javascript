# Rate Limiter — Low-Level Design (JavaScript)

Runnable **Node.js** model for common **per-user** rate-limiting algorithms, aligned with machine-coding style write-ups and system-design primers:

- [Saurabh Choudhary — LLD rate limiter (Java + walkthrough)](https://medium.com/@choudharys710/lld-machine-coding-w-implementation-rate-limiter-34f87e74120f)
- [ByteByteGo — Design a rate limiter](https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter)
- [akhileshmj — LLD #7 API rate limiter](https://akhileshmj.medium.com/lld-7-api-rate-limiter-2a41c327ac66)

This folder is **in-process, in-memory** (no Redis, no distributed consensus). The focus is **clean boundaries**: a **facade** (`RateLimiterService`), a **factory** that picks an algorithm, and **Strategy** implementations you can swap or extend.

---

## 1. Problem statement

Implement an API-style **rate limiter** where each **registered user** is associated with one of several algorithms:

1. **Fixed window** — count requests in a wall-clock window; reset when the window advances.
2. **Sliding window** — allow at most *N* requests in the last *W* ms (timestamp list; prune old entries).
3. **Token bucket** — capacity *C*; tokens refill continuously at a rate derived from “*N* requests per *W* seconds.”
4. **Leaky bucket** — FIFO queue per user; at most *C* items waiting; a timer “leaks” one queued slot per interval (smooth output).

**Core operations:** register a user with `(algorithm, maxRequests, windowSeconds)`, then **allow or deny** each incoming request by `userId`.

**Non-goals:** global/distributed limits, IP + user composite keys, persistence, HTTP middleware integration (easy to add as a thin adapter).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Facade:** `RateLimiterService` holds `userId → limiter` and exposes `registerUser`, `allowRequest`, `unregister`.
- **Factory:** `createRateLimiter(algorithm, maxRequests, windowMs)` maps the four enum values to concrete classes.
- **Strategy:** each algorithm is a separate class with `allowRequest(userId)` (and `destroy()` only on leaky bucket for timer cleanup).

### Factory → strategy

```mermaid
flowchart LR
  F[createRateLimiter] --> A[FixedWindowRateLimiter]
  F --> B[SlidingWindowRateLimiter]
  F --> C[TokenBucketRateLimiter]
  F --> D[LeakyBucketRateLimiter]
```

### Request path

```mermaid
sequenceDiagram
  participant CLI as index.js / demo.mjs
  participant S as RateLimiterService
  participant L as Concrete limiter
  CLI->>S: allowRequest(userId)
  S->>L: allowRequest(userId)
  L-->>S: true / false
  S-->>CLI: ALLOW / DENY
```

### Token bucket vs leaky bucket (conceptual)

| Idea | Token bucket | Leaky bucket (this repo) |
|------|--------------|---------------------------|
| Burst | Refill adds tokens; can allow bursts up to capacity | Queue fills up to capacity; steady leak drains queue |
| Deny when | Not enough tokens | Queue full |

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `RateLimiterService` | Per-user map; register / allow / unregister (`destroy` on leaky) |
| `RateLimiterFactory` | `Algorithm` enum + `createRateLimiter` |
| `FixedWindowRateLimiter` | Per-user count + window start |
| `SlidingWindowRateLimiter` | Per-user list of request timestamps |
| `TokenBucketRateLimiter` | Per-user tokens + refill rate |
| `LeakyBucketRateLimiter` | Per-user FIFO queues + `setInterval` leak |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class RateLimiterService {
    +registerUser()
    +allowRequest()
  }
  class IRateLimiter {
    <<interface>>
    +allow()
  }
  class FixedWindowRateLimiter
  class SlidingWindowRateLimiter
  class TokenBucketRateLimiter
  class LeakyBucketRateLimiter
  RateLimiterService --> IRateLimiter
  IRateLimiter <|.. FixedWindowRateLimiter
  IRateLimiter <|.. SlidingWindowRateLimiter
  IRateLimiter <|.. TokenBucketRateLimiter
  IRateLimiter <|.. LeakyBucketRateLimiter
```

---

## 4. How the JavaScript works

- **`npm start`** runs `index.js`: readline REPL — `register`, `allow`, `unregister`, `algorithms`, `h`, `q`.
- **`npm run demo`** runs `demo.mjs`: registers four users with different algorithms and prints ALLOW/DENY for seven rounds (1s apart), similar spirit to a Java `main` in machine-coding articles.
- **Window parameters:** `registerUser` takes **seconds** for the window; internally multiplied by 1000 for strategies.
- **Leaky bucket:** `unregister` or process exit should clear the timer; `LeakyBucketRateLimiter` uses `unref()` when available so a demo does not keep Node alive solely on the interval.

---

## 5. Commands to run

```bash
cd interviews/19-rate-limiter
npm start          # interactive REPL
npm run demo       # scripted seven-round demo (~7s)
```

---

## 6. What you will see (`npm run demo`)

Four users hit their limiters once per second for seven seconds. You should see **sliding** deny when the rolling window is full, **fixed** deny when the fixed window’s count exceeds the cap, while **token** and **leaky** behave according to their refill/leak schedules. Exact lines depend on timing.

---

## 7. File reference

| File | Role |
|------|------|
| `index.js` | REPL entry |
| `demo.mjs` | Scripted demo |
| `RateLimiterService.js` | Facade + re-export `Algorithm` |
| `RateLimiterFactory.js` | Factory + `Algorithm` |
| `strategies/FixedWindowRateLimiter.js` | Fixed window |
| `strategies/SlidingWindowRateLimiter.js` | Sliding window |
| `strategies/TokenBucketRateLimiter.js` | Token bucket |
| `strategies/LeakyBucketRateLimiter.js` | Leaky bucket + `destroy` |

---

## 8. Interviewer Q&A (short)

| Question | Talking point |
|----------|----------------|
| Why four algorithms? | Trade-offs: boundary effects (fixed), memory (sliding), burst vs smooth (token vs leaky). |
| Distributed deployment? | This design is per-process; production uses Redis + Lua/atomic counters or centralized gateway. |
| Clock skew? | In-memory `Date.now()`; distributed systems need coordinated clocks or logical counters. |

---

## 9. References & talk track (~60s)

“I expose a small **service** that maps each **user id** to a **rate limiter** built by a **factory** from an **algorithm enum**. Fixed and sliding windows are counting problems; token bucket tracks refill; leaky bucket uses a **queue plus periodic leak** and exposes **destroy** for the timer. For production I’d plug this behind an HTTP layer and back it with a shared store if we need global limits.”

---

## 10. Diagram — algorithm choice (interview)

```mermaid
flowchart TD
  Q[Incoming request] --> M{User registered?}
  M -->|no| E[Reject / throw]
  M -->|yes| A{Algorithm type}
  A --> F[Fixed: window boundary]
  A --> S[Sliding: prune old timestamps]
  A --> T[Token: refill vs capacity]
  A --> L[Leaky: queue + interval drain]
```

---

## 11. Diagram — class-level view

```mermaid
classDiagram
  class RateLimiterService {
    +registerUser()
    +allowRequest()
    +unregister()
  }
  class RateLimiterFactory {
    +createRateLimiter()
  }
  RateLimiterService --> RateLimiterFactory : uses
  RateLimiterFactory ..> FixedWindowRateLimiter
  RateLimiterFactory ..> SlidingWindowRateLimiter
  RateLimiterFactory ..> TokenBucketRateLimiter
  RateLimiterFactory ..> LeakyBucketRateLimiter
```

---

Personal study material — adapt freely.
