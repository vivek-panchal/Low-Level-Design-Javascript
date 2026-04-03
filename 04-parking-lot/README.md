# Parking Lot — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** implementation of a **multi-floor parking lot**: typed spots per vehicle, **singleton** garage, `park` / `unpark` by license plate, and optional **auto simulation**. Descriptions use **JavaScript / ESM** only.

---

## 1. Problem statement

Model a parking system where:

1. There are **multiple floors**; each floor has a configurable mix of **Bike**, **Car**, and **Truck** spots.
2. Vehicles are **Bike**, **Car**, or **Truck** (motorcycle maps to bike spots; bus alias maps to truck in this CLI).
3. Each **spot** accepts **only** its declared vehicle type (no “compact fits anywhere” rule in this exercise).
4. **Park** assigns the **first compatible free spot** searching **floors in order**, then spots in **insertion order**.
5. **Unpark** by **license plate** (string) — O(1) lookup via a **plate → spot** map.
6. Report **availability** per floor and per vehicle type.
7. **Singleton** `ParkingLot` for one logical garage per session; **factory** for building vehicles from CLI tokens.

**Improvement vs some reference snippets:** On **park**, the vehicle must be **registered** in the plate map when the spot is assigned — otherwise unpark cannot find the car.

**Out of scope:** pricing tickets, payment, multi-slot vehicles, threading (see cross-questions).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Singleton `ParkingLot`:** One garage per process; **plate → spot** map gives **O(1) unpark**.
- **Park:** Scan **floors in order**, then spots in order; first **typed** free spot that matches vehicle.
- **SRP:** `ParkingSpot` (one slot), `ParkingFloor` (collection), `ParkingLot` (policy + global map).

### Flow — park

```mermaid
flowchart TD
  A[parkCar vehicle] --> B[For each floor in order]
  B --> C{findAvailableSpot type?}
  C -->|found| D[spot.parkCar + map plate→spot]
  C -->|not on floor| B
  D --> E[Success]
  C -->|all floors exhausted| F[Failure]
```

### Structure

```mermaid
flowchart LR
  PL[ParkingLot] --> F1[Floor 1]
  PL --> F2[Floor 2]
  F1 --> S1[Spots...]
  PL --> M[Map plate → spot]
```

---

## 3. Solution shape (what each layer does)

| Piece | Responsibility |
|-------|----------------|
| **`VehicleKind`** | String constants: `Bike`, `Car`, `Truck`. |
| **`Vehicle`** | Base + subclasses; **`getNumber()`** = plate, **`getType()`** = kind. |
| **`VehicleFactory`** | **`createVehicle(kind, plate)`** from CLI tokens. |
| **`ParkingSpot`** | One slot: type, optional parked vehicle, **`parkCar`** / **`unparkCar`**, **`isAvailable`**. |
| **`ParkingFloor`** | List of spots; **`findAvailableSpot(vehicleType)`**; **`reportAvailability`**. |
| **`ParkingLot`** | **Singleton** `getInstance` / **`resetInstance`**; **`parkCar`**, **`unparkCar`**, **`Map` plate → spot**; **`spotAvailability`**. |
| **`FloorFactory`** | Builds a floor with a given bike/car/truck spot mix. |
| **`index.js`** | Interactive mode (manual vs auto), garage setup, REPL. |
| **`autoSimulation.js`** | Fills lot, then edge-case logs (duplicate park, full lot, unpark, re-park). |
| **`demo.mjs`** | Scripted smoke (`npm run demo`). |

**Patterns:** Singleton (one lot), optional Factory (vehicles), **SRP** (spot vs floor vs lot).

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class ParkingLot {
    +parkVehicle()
    +unparkVehicle()
  }
  class ParkingFloor {
    +spots
  }
  class ParkingSpot {
    +vehicle
  }
  class Vehicle
  class VehicleFactory
  ParkingLot --> ParkingFloor
  ParkingFloor --> ParkingSpot
  ParkingSpot --> Vehicle
  VehicleFactory ..> Vehicle
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Startup (`index.js`)

1. Choose **Manual** or **Auto** (auto-run simulation after setup).
2. **Garage setup:** name, number of floors, per floor **bike / car / truck** spot counts, optional hourly rate (for display; `0` = no fee).
3. **`ParkingLot.getInstance()`** builds or reuses the singleton; floors are created via **`FloorFactory`**.

### 3.2 Park

1. Parse **`park <kind> <plate>`** (aliases: `b`, `2w`, `motorcycle` → bike; `t`, `bus` → truck).
2. **`VehicleFactory.createVehicle`** builds the vehicle.
3. **`ParkingLot.parkCar(vehicle)`** iterates **floors in order**, then **`findAvailableSpot`** on each floor.
4. On success: spot **`parkCar`**, **`carSpotMap.set(plate, spot)`** (or equivalent name in code).

### 3.3 Unpark

1. **`unparkCar(plate)`** looks up the spot in the map, clears vehicle, **`delete`** from map.

### 3.4 Auto mode

1. If total spots **=== 0**, simulation **exits early** (no infinite fill loop).
2. Otherwise fills **all** spots, logs, then runs **duplicate park**, **park when full**, **unpark**, **re-park**, invalid unpark.

### 3.5 `new` in manual mode

**Clears the singleton** via **`resetInstance()`** and runs setup again.

---

## 5. Commands to run

**Prerequisites:** Node.js (LTS). No npm dependencies. **`"type": "module"`** in `package.json`.

```bash
cd interviews/04-parking-lot
node index.js          # interactive
npm start              # same as node index.js
npm run demo           # non-interactive smoke (demo.mjs)
```

Use a **real TTY**; piping stdin into `readline` often only satisfies the first prompts.

---

## 6. What you will see (demo)

### 5.1 Run mode (first question)

- **Manual** — After setup, you type **`park`** / **`unpark`** / **`a`** / … (see table below).
- **Auto** — After setup, the program **fills every spot**, logs steps, then **edge-case** scenarios. You can then open **manual** mode on the same lot.

**Auto sub-options:** **Custom** (same questions as manual) or **Quick preset** (two floors, fixed mix).

### 5.2 Manual commands

| Command | Action |
|---------|--------|
| `park bike <plate>` | Park bike (`b`, `2w`, `motorcycle` aliases) |
| `park car <plate>` | Park car |
| `park truck <plate>` | Park truck (`t`; `bus` → truck spot) |
| `unpark <plate>` | Leave |
| `a` | Availability |
| `parked` | List parked (plate, kind, floor, spot id) |
| `new` | **Reset singleton** and run setup again |
| `h` / `q` | Help / quit |

---

## 7. File reference

| File | Role |
|------|------|
| `VehicleKind.js` | `Bike`, `Car`, `Truck` constants. |
| `Vehicle.js` | Base `Vehicle` + `Bike` / `Car` / `Truck`. |
| `VehicleFactory.js` | `createVehicle(kind, plate)` for CLI. |
| `ParkingSpot.js` | Typed spot; `parkCar` / `unparkCar`; `isAvailable`. |
| `ParkingFloor.js` | `addSpot`, `reportAvailability`, `findAvailableSpot`. |
| `ParkingLot.js` | Singleton `getInstance` / `resetInstance`, `parkCar`, `unparkCar`, `spotAvailability`. |
| `FloorFactory.js` | `createFloor(id, { bike, car, truck })`. |
| `index.js` | Terminal: run mode + setup + manual loop. |
| `autoSimulation.js` | Auto fill + edge cases. |
| `demo.mjs` | Non-interactive demo. |
| `package.json` | ESM, `start` / `demo` scripts. |

---

## 8. Interviewer questions — what to answer

**Q: Why singleton?**  
**A:** One logical garage per application/session; avoids multiple lots with conflicting maps. Tests use **`resetInstance()`**.

**Q: How do you find a spot?**  
**A:** Iterate floors in order, then spots in order; first **matching type** and **free**.

**Q: How is unpark O(1)?**  
**A:** `Map` from license plate to `ParkingSpot`.

**Q: What if two vehicles have the same plate?**  
**A:** Second park overwrites the map entry — production would use uniqueness or ticket ids.

**Q: Thread safety?**  
**A:** Not in this CLI; for HTTP, **mutex or serialized queue** per lot around `parkCar`/`unparkCar`.

**Q: Why not one class for everything?**  
**A:** **SRP** — spot (one slot), floor (collection + local search), lot (global policy + map).

---

## 9. Cross-questions (follow-ups)

| Follow-up | Direction |
|-----------|-----------|
| **Pricing by type** | Strategy per `Vehicle` or spot type; `Ticket` with entry time. |
| **Handicapped / EV spots** | New spot types or tags; filter in `findAvailableSpot`. |
| **Multi-level truck** | Model **contiguous spots** or `LargeVehicle` reserving N slots. |
| **`getInstance` ignores args after first** | Document explicitly — or throw on mismatched name on second call. |
| **Zero spots configured** | Auto simulation **exits early**; manual still works for empty lot. |

---

## 10. Patterns & practices

- **Singleton** — one `ParkingLot` per process session; `resetInstance()` for `new` garage in the CLI.  
- **Factory (optional)** — `VehicleFactory` for CLI / dynamic creation.  
- **SRP** — spot vs floor vs lot.  
- **Concurrency** — not needed for this stdin loop; for HTTP, wrap `parkCar` / `unparkCar` in a per-lot mutex or queue.

---

## 11. References

- [awesome-low-level-design / TypeScript ParkingLot](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/ParkingLot) — **primary shape**: typed spots, `ParkingFloor`, singleton `ParkingLot`, plate → spot map.
- [ByteByteGo — Design a parking lot](https://bytebytego.com/courses/object-oriented-design-interview/design-a-parking-lot) — interview framing.

---

Personal interview practice — adapt freely.
