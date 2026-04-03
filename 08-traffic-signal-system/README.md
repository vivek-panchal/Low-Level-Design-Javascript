# Traffic Signal System — Low-Level Design (JavaScript)

Runnable **Node.js** implementation aligned with [awesome-low-level-design — Designing a Traffic Signal Control System](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/traffic-signal.md) and the [TypeScript TrafficSignalSystem](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/TrafficSignalSystem) (`Direction`, `TrafficLight`, state pattern, `TrafficSignalController`, `Intersection`).

---

## 1. Problem statement

From the [problem spec](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/traffic-signal.md):

1. Control traffic at an intersection with **multiple roads / directions**.
2. Support signal colours **RED**, **YELLOW**, **GREEN**.
3. **Configurable duration** per direction and per state.
4. **Smooth transitions** via timed state changes.
5. **Emergency** handling (ambulance / fire truck) — this repo exposes **`emergency <DIR>`** which clears pending timers and gives that direction **GREEN** immediately (same mechanism as manual override, with explicit logging).
6. **Extensible** — add directions or states by extending `Direction` / new state classes.

**Out of scope:** physical hardware, vehicle detection sensors, adaptive ML timing.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Per-direction signal:** Each direction has GREEN → YELLOW → RED cycle; conflicting directions stay mutually exclusive via controller rules.
- **Controller / tick:** Time-based or step simulation advances phases; optional vehicle sensors (this repo: deterministic tick).
- **State pattern:** Signal state machine per direction or centralized phase table.

### Flow — intersection phase

```mermaid
flowchart LR
  subgraph NS
    N[North-South GREEN]
  end
  subgraph EW
    E[East-West RED]
  end
  N -->|after timer| Y[Yellow]
  Y -->|clear| ALLRED[All red buffer]
  ALLRED --> EW_GREEN[East-West GREEN]
```

### Structure

```mermaid
flowchart TB
  C[TrafficController] --> D1[Direction N]
  C --> D2[Direction E]
  C --> D3[Direction S]
  C --> D4[Direction W]
```

---

## 3. Solution shape (GitHub-aligned)

| Piece | Responsibility |
|-------|----------------|
| **`Direction`** | `NORTH`, `SOUTH`, `EAST`, `WEST` (string enums like TS `DirectionEnum`). |
| **`GreenState` / `YellowState` / `RedState`** | **State pattern**: each implements `handle(light, controller, direction)` and `getName()`. |
| **`TrafficLight`** | Per-direction **current state**; `setState`, `handle(controller)`. |
| **`TrafficSignalController`** | **`scheduleStateChange`** (`setTimeout`), **`getSignalDuration`**, **`getNextDirection`** (round-robin), **`manualOverride`**, **`emergencyApproach`**, **`clearTimers`**. |
| **`Intersection`** | Holds maps of lights + duration config; delegates **`start`** / **`manualOverride`** / **`emergency`** to the controller. |

**Flow:** **GREEN** → (after green duration) **YELLOW** → (after yellow duration) **RED** → (after red duration) **next** direction’s **GREEN**. Matches the TypeScript reference’s `GreenState` / `YellowState` / `RedState` logic.

**Note:** This model drives **one active cycle** through directions; it does not model conflicting greens across the full intersection matrix (a real junction would enforce “all other directions RED”). For LLD interviews, call that out explicitly.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class TrafficController {
    +tick()
  }
  class Intersection {
    +directions
  }
  class TrafficLight {
    +state
  }
  TrafficController --> Intersection
  Intersection --> TrafficLight
```

---

## 4. How the JavaScript code works

1. **`Intersection.start(NORTH)`** sets NORTH’s light to **`GreenState`** and calls **`handle`**.
2. **`GreenState.handle`** logs, reads duration from **`signalDurations.get(direction).get('GREEN')`**, schedules **`YellowState`** after that many **seconds**.
3. **`YellowState`** schedules **`RedState`**.
4. **`RedState`** schedules the **next** direction’s **`GreenState`** after the RED duration (round-robin order: NORTH → SOUTH → EAST → WEST).
5. **`manualOverride`** / **`emergencyApproach`**: **`clearTimers()`**, set chosen direction to **`GreenState`**, **`handle`** to resume the cycle.

---

## 5. Commands to run

```bash
cd interviews/08-traffic-signal-system
node index.js
# or npm start
npm run demo
```

- **`index.js`** — interactive; you can **`start`**, **`override`**, **`emergency`**, **`status`**.
- **`demo.mjs`** — short sub-second phases, runs a few cycles, triggers **emergency**, then exits.

---

## 6. Interactive CLI

| Command | Action |
|---------|--------|
| `start <DIR>` | Start cycle from `NORTH` \| `SOUTH` \| `EAST` \| `WEST` |
| `override <DIR>` | Manual override → GREEN (clears pending timers) |
| `emergency <DIR>` | Emergency vehicle priority (clears timers + GREEN) |
| `status` | Print each direction’s current state name |
| `h` / `q` | Help / quit (`q` clears timers) |

---

## 7. File reference

| File | Role |
|------|------|
| `Direction.js` | Direction constants + `allDirections` |
| `SignalStates.js` | `GreenState`, `YellowState`, `RedState` |
| `TrafficLight.js` | Light + delegation to state |
| `TrafficSignalController.js` | Timing, round-robin, overrides |
| `Intersection.js` | Facade: id, maps, controller |
| `index.js` | REPL |
| `demo.mjs` | Timed demo |
| `package.json` | ESM, `start` / `demo` |

---

## 8. Interviewer Q&A (short)

**Q: Why the State pattern?**  
**A:** Each colour has different behaviour and “what happens next”; states encapsulate transitions instead of a large switch.

**Q: How does the timer work?**  
**A:** `setTimeout` schedules the next state; `clearTimers` cancels pending work before overrides/emergency.

**Q: Is this thread-safe?**  
**A:** Node runs one main thread; a multi-threaded runtime would use a **single scheduler queue** or **lock** around controller state.

---

## 9. References

- [Problem — traffic-signal.md](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/traffic-signal.md)
- [TypeScript — TrafficSignalSystem](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/TrafficSignalSystem)

---

Personal practice — adapt freely.
