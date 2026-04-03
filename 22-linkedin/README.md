# Professional networking (LinkedIn-style) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — LinkedIn](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/linkedin.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/linkedin).

In-memory **singleton facade**, **repositories**, **connection requests** (pending / accept / decline), **1:1 messaging** (connections only), **job postings** with **apply**, **keyword search ranking** (strategy-style), and **notifications** for requests, messages, jobs, and applications.

---

## 1. Problem statement (scope)

- **Auth:** register / login; **profile** (headline, summary, experiences, education, skills).
- **Connections:** send request, accept / decline, list connections; dedupe pending between the same pair.
- **Messaging** between **connected** users only; inbox / sent views.
- **Jobs:** post (employer), search (keyword + filters), apply; applicants get notifications.
- **Search** users and jobs with a simple **relevance score** (interview stand-in for Elasticsearch / inverted index).
- **Notifications** persisted per user with typed payloads.

**Out of scope:** feed ranking, companies as first-class entities, endorsements, real-time WebSockets, graph “degrees of separation” at scale.

---

## 2. Diagrams

### Component structure

```mermaid
flowchart TB
  LI[LinkedInService]
  LI --> UR[UserRepository]
  LI --> CR[ConnectionRequestRepository]
  LI --> JR[JobRepository]
  LI --> NR[NotificationRepository]
  LI --> KR[KeywordSearchRanker]
```

### Connection request flow

```mermaid
sequenceDiagram
  participant A as User A
  participant S as LinkedInService
  participant B as User B
  A->>S: sendConnectionRequest(A, B)
  S->>S: reject if self / already connected / duplicate pending
  S->>S: persist request in ConnectionRequestRepository
  S->>B: notification CONNECTION_REQUEST
  B->>S: respondToRequest(accept)
  S->>S: add symmetric connectionIds
  S->>A: notification CONNECTION_ACCEPTED
```

### Messaging rule (connections only)

```mermaid
flowchart LR
  M[sendMessage] --> C{Are sender & receiver connected?}
  C -->|no| E[Error]
  C -->|yes| SAVE[Persist Message + notify]
```

### Search ranking (concept)

```mermaid
flowchart TB
  Q[Query keywords] --> U[Rank users: headline, summary, skills, job titles]
  Q --> J[Rank jobs: title, description, company]
  U --> OUT[Sorted results]
  J --> OUT
```

---

## 3. Solution shape

| Piece | Role |
|-------|------|
| `LinkedInService` | Facade for all use-cases |
| `User`, `Profile`, `Experience`, `Education`, `Skill` | Profile model |
| `ConnectionRequest`, `Message`, `JobPosting`, `Notification` | Domain |
| `KeywordSearchRanker` | Strategy-style scoring for user/job search |
| `UserRepository`, `ConnectionRequestRepository`, `JobRepository`, `NotificationRepository` | In-memory persistence |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class LinkedInService {
    +registerUser()
    +sendConnectionRequest()
    +applyToJob()
  }
  class UserRepository
  class JobRepository
  class ConnectionRequestRepository
  class KeywordSearchRanker
  LinkedInService --> UserRepository
  LinkedInService --> JobRepository
  LinkedInService --> ConnectionRequestRepository
  LinkedInService --> KeywordSearchRanker
```

---

## 4. How the JavaScript works

1. **Singleton** `getInstance` wires four repositories; `resetInstance` clears them for tests/demos.
2. **Connections:** `sendConnectionRequest` uses `findPendingBetween` to avoid duplicate pendings; accept adds both users to each other’s `connectionIds`.
3. **Messages:** `sendMessage` verifies `connectionIds` contains the peer before saving.
4. **Jobs:** `applyToJob` appends applicant id and notifies the poster.
5. **Search:** `KeywordSearchRanker` tokenizes query and scores text fields (interview simplification).

---

## 5. Commands

```bash
cd interviews/22-linkedin
npm run demo
npm start
```

---

## 6. File reference

| Path | Role |
|------|------|
| `LinkedInService.js` | All use-cases |
| `entities/*` | Domain types |
| `repository/*` | Data access |
| `strategy/KeywordSearchRanker.js` | Search scoring |
| `enums/*` | Request / notification types |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 7. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Scale** | Shard users by id; connection graph in graph DB; search in OpenSearch. |
| **Feed** | Fan-out on write vs read; rank by engagement + recency. |
| **Messaging** | Outbox + Kafka; read receipts; E2E encryption product decision. |

---

## 8. Talk track (~60s)

“I use a **facade** over **repositories** so the interview stays clean. **Connections** are explicit requests with **notifications**; **messaging** is gated on **mutual connection**. **Jobs** are CRUD plus **apply** side effects. **Search** is a pluggable **ranker** so you can swap a real inverted index later without changing the service API.”

---

Personal practice — adapt freely.
