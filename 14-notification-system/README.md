# Notification System — Low-Level Design (JavaScript)

Runnable **Node.js** model for a **multi-client notification service**: subscribers register **per client**, and each registration maps **severity** → **composite channel strategy** (Strategy + composite), matching the framing in [LLD: Design Notification System (Substack)](https://programmingappliedai.substack.com/p/lld-design-notification-system).

Further reading:

- [LeetCode — Amazon LLD: notification system](https://leetcode.com/discuss/post/2312435/amazon-lld-notification-system-by-pravee-moxy/)
- [Comment thread on the same post](https://leetcode.com/discuss/post/2312435/amazon-lld-notification-system-by-pravee-moxy/comments/2865962/)
- [Medium — scalable notification system (HLD → LLD)](https://medium.com/@tanushree2102/designing-a-scalable-notification-system-from-hld-to-lld-e2ed4b3fb348)

---

## 1. Problem statement (one line)

Design a notification service where **multiple clients** publish events, **subscribers** can subscribe to **multiple clients**, and each subscriber defines a **custom multi-channel strategy per client** for each **urgency level** (`HIGH`, `MEDIUM`, `LOW`).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Publish–subscribe per client:** Each `clientId` has many `SubscriptionPreference` rows; each row is one subscriber’s **severity → composite channels** map.
- **Strategy + composite:** Individual channels (`email`, `sms`, `phone`) implement `send`; `DeliveryStrategy` runs them in order — **open/closed** for new channels.
- **No central switch on severity:** Routing is entirely in the per-subscriber map.

### Flow — publish notification

```mermaid
flowchart TD
  P[publish Notification] --> R[Registry by clientId]
  R --> L[For each SubscriptionPreference]
  L --> G[getStrategy severity]
  G -->|found| E[DeliveryStrategy.execute]
  G -->|null| X[Skip subscriber]
  E --> C1[Channel sends...]
```

### Structure

```mermaid
flowchart TB
  NS[NotificationService] --> Reg[SubscriptionRegistry]
  Reg --> Pref[SubscriptionPreference]
  Pref --> DS[DeliveryStrategy]
  DS --> Ch[Channels]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `Severity`, `ChannelType` | Enums / constants |
| `Client`, `Subscriber`, `Notification` | Domain models |
| `emailChannel`, `smsChannel`, `phoneChannel` | **Strategy** — `send(subscriber, notification)` |
| `DeliveryStrategy` | **Composite** — runs ordered list of channels |
| `SubscriptionPreference` | `clientId` + `subscriber` + `Map<severity, DeliveryStrategy>` |
| `SubscriptionRegistry` | `clientId` → list of preferences |
| `NotificationService` | `publish(notification)` resolves strategies and executes |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class NotificationService {
    +send()
  }
  class Notification
  class NotificationChannel
  class Subscriber
  NotificationService --> Notification
  NotificationService --> NotificationChannel
  NotificationService --> Subscriber
```

---

## 4. How it works

1. A **notification** carries `clientId`, `severity`, and `message`.
2. The registry returns every `SubscriptionPreference` for that `clientId`.
3. For each preference, `getStrategy(severity)` returns a `DeliveryStrategy` (or nothing if unconfigured).
4. `DeliveryStrategy.execute` invokes each channel’s `send` — no `if` on severity inside channels; configuration lives in the maps.

Out of scope here: async queues (Kafka/SQS), retries, rate limits, persistence — see the Medium article for HLD-style scaling.

---

## 5. Commands

```bash
cd interviews/14-notification-system
npm run demo
npm start
```

REPL: `publish amazon HIGH Your message here`, `h`, `q`.

---

## 6. File reference

| File | Role |
|------|------|
| `enums/Severity.js`, `ChannelType.js` | Constants |
| `entities/Client.js`, `Subscriber.js`, `Notification.js` | Models |
| `channels/*.js` | Channel strategies |
| `DeliveryStrategy.js` | Composite |
| `SubscriptionPreference.js`, `SubscriptionRegistry.js` | Preferences + lookup |
| `NotificationService.js` | Orchestrator |
| `demo.mjs` | Scripted demo (Substack-style config) |
| `index.js` | REPL |
| `package.json` | ESM + scripts |

---

## 7. Interviewer notes

- **New channel:** add a module with `send`, plug it into `DeliveryStrategy` constructors in config.
- **New severity:** extend `Severity` and add entries to each subscriber’s `Map`.
- **New client:** new `clientId` and new `SubscriptionPreference` rows — no change to `NotificationService.publish` loop.

---

Personal practice — adapt freely.
