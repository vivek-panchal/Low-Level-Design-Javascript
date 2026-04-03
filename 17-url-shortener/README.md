# URL Shortener (TinyURL-style) — Low-Level Design (JavaScript)

Runnable **Node.js** model for shortening **http(s)** URLs and resolving them back, aligned with common interview and system-design write-ups:

- [GeeksforGeeks — URL shortener system design](https://www.geeksforgeeks.org/system-design/system-design-url-shortening-service/) (Base62 space, capacity, DB/caching context)
- [LeetCode discussion — URL shortening like TinyURL](https://leetcode.com/discuss/post/124658/design-url-shortening-service-like-tinyu-047o/)
- [Medium — URL shortener LLD (Java-oriented)](https://codexbook.medium.com/building-a-url-shortner-service-in-java-low-level-design-d422f10de870)

This folder is **in-memory only** (no Redis/DB/shards); it shows **class boundaries** you would keep when swapping storage.

---

## 1. Problem statement

1. **`shorten(longUrl)`** — Return a **unique short URL** (base + code).
2. **`expand(shortUrl)`** (or bare **code**) — Return the **original long URL**, or `null` if missing/expired.
3. **Default expiry** — Mappings expire after a configurable TTL (default ~**5 years**, same order of magnitude as GFG “store 5 years” examples).
4. **Optional dedupe** — Same long URL can map to the **same** short code (saves rows in a real DB).

Non-goals here: distributed counters, consistent hashing, analytics, rate limits (discussed in GFG HLD).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Counter → Base62:** Monotonic id per new short link (like a **counter service**); encode with **62-character alphabet** — huge space, avoids MD5 collision handling in this demo.
- **Two maps:** `shortCode → UrlMapping` for resolve; optional `longUrl → code` for **dedupe** (saves rows in production DB).
- **TTL:** `expand` checks `expiresAt`; expired entries removed (lazy cleanup).

### Flow — shorten and resolve

```mermaid
flowchart TD
  S[shorten longUrl] --> V{Valid http/https?}
  V -->|no| E[Throw]
  V -->|yes| D{Dedupe hit?}
  D -->|yes active| R[Return existing short]
  D -->|no| C[counter++ → Base62]
  C --> P[Store mapping + TTL]
  P --> O[Return base + code]
  X[expand] --> L[Lookup code]
  L --> M{Expired?}
  M -->|yes| N[null]
  M -->|no| Y[longUrl]
```

### Structure

```mermaid
flowchart TB
  svc[UrlShortenerService] --> M1[Map code → UrlMapping]
  svc --> M2[Map longUrl → code]
  svc --> G[ShortCodeGenerator]
  G --> B62[Base62 encode]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `Base62` | `encodeBase62` / `decodeBase62` — **62-character alphabet** (0-9, a-z, A-Z) |
| `ShortCodeGenerator` | Monotonic **counter** → unique code (counter-service pattern) |
| `UrlMapping` | `longUrl`, `createdAt`, `expiresAt`, `isExpired()` |
| `UrlShortenerService` | Singleton facade: `shorten`, `expand`, in-memory maps |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class UrlShortenerService {
    +shorten()
    +resolve()
  }
  class UrlEntry {
    +shortKey
    +longUrl
    +expiresAt
  }
  UrlShortenerService --> UrlEntry
```

---

## 4. How it works

- Each new link increments an internal counter and encodes it in **Base62** (GFG-style; avoids MD5 collision handling in this demo).
- **`byCode`**: `shortCode → UrlMapping`.
- **`longToCode`**: optional reverse index for **dedupe**.
- **Expiry**: `expand` drops expired entries and returns `null`.

Production would add: persistence, uniqueness check before insert (race-safe), unpredictable codes if required (random + retry), read-through cache.

---

## 5. Commands

```bash
cd interviews/17-url-shortener
npm run demo
npm start
```

---

## 6. File reference

| File | Role |
|------|------|
| `Base62.js` | Integer ↔ Base62 string |
| `ShortCodeGenerator.js` | Counter-based codes |
| `UrlMapping.js` | Stored record + expiry |
| `UrlShortenerService.js` | API + maps |
| `demo.mjs` | Scripted demo |
| `index.js` | REPL |
| `package.json` | ESM + scripts |

---

## 7. Interview follow-ups

- **Unpredictable shorts:** random 7-char Base62 + DB `UNIQUE` constraint + retry (GFG “not predictable”).
- **Scale:** dedicated counter service / Snowflake IDs; sharding by code prefix.
- **Read path:** Redis cache for `code → longUrl` (GFG caching section).

---

Personal practice — adapt freely.
