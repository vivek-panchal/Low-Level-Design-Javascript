# Ride-sharing service (Uber-like) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — ride sharing](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/ride-sharing-service.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/ridesharingservice).

**Passengers**, **drivers** (`AVAILABLE` / `BUSY`), **rides** with **REQUESTED → ACCEPTED → IN_PROGRESS → COMPLETED**, **nearest-driver** matching by **haversine-style** Euclidean proxy on lat/lng, **fare** = base + distance × rate by **REGULAR** / **PREMIUM**, **payment** stub on complete.

---

## 1. Problem statement

Request ride with pickup/destination and type; drivers **accept**; **start** / **complete** with payment flag; **cancel** frees driver; **notifications** log (demo).

---

## 2. Diagrams

```mermaid
sequenceDiagram
  participant P as Passenger
  participant S as RideSharingService
  participant D as Driver
  P->>S: requestRide
  S->>S: enqueue / notify
  D->>S: acceptRide
  S->>S: fare = calculateFare
  D->>S: startRide / completeRide
```

---

## 3. Solution shape

| Type | Role |
|------|------|
| `RideSharingService` | Singleton facade |
| `Ride`, `Passenger`, `Driver`, `Location` | Domain |
| `RideStatus`, `RideType`, `DriverStatus` | Enums |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class RideSharingService {
    +requestRide()
    +acceptRide()
    +completeRide()
  }
  class Ride
  class Passenger
  class Driver
  class Location
  RideSharingService --> Ride
  Ride --> Passenger
  Ride --> Driver
  Ride --> Location
```

---

## 4. Commands

```bash
cd interviews/32-ride-sharing-service
npm run demo
npm start
```

---

## 5. File reference

| File | Role |
|------|------|
| `RideSharingService.js` | Core API |
| `entities/*`, `enums/*` | Domain |
| `demo.mjs` / `index.js` | Demo + REPL |

---

## 6. Talk track (~60s)

“I model **rides** as a **state machine**. **Matching** here is **nearest available driver** to pickup using a simple **distance** helper—production would use **geohash**, **supply heatmaps**, and **surge**. **Fare** is **strategy-like** per **ride type**. **Payment** is a stub on **complete**; real systems **authorize** at request and **capture** at drop-off.”

---

Personal practice — adapt freely.
