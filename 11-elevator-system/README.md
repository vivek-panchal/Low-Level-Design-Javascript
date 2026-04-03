# Elevator System — Low-Level Design (JavaScript)

Runnable **Node.js** elevator simulation aligned with [awesome-low-level-design — Designing an Elevator System](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/elevator-system.md), adapted from the Java-oriented reference into a JavaScript architecture.

Useful references:
- [awesome-low-level-design problem statement](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/elevator-system.md)
- [Java implementation folder](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/elevatorsystem)
- [HelloInterview elevator breakdown](https://www.hellointerview.com/learn/low-level-design/problem-breakdowns/elevator)

---

## 1. Problem statement

1. Multiple elevators serve multiple floors.
2. External hall calls (`UP` / `DOWN`) and internal cabin destination requests.
3. Scheduler should pick a good elevator (proximity + direction-aware heuristic here).
4. Elevators process concurrent requests efficiently (SCAN-style up queue + down queue).
5. Capacity exists as configuration (movement simulation only; passenger counts are out of scope).
6. Thread safety/concurrency is discussed in design notes; this repo uses a deterministic tick simulation.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **SCAN-style queues:** Each elevator keeps **sorted up-stops** and **sorted down-stops**; processes current direction until empty, then flips.
- **Strategy for hall call:** `NearestElevatorStrategy` scores elevators by distance and direction fit — pluggable scheduler.
- **State pattern:** Elevator states (`Idle`, `MovingUp`, `MovingDown`) control how requests merge into queues and how one simulation step behaves.

### Flow — hall call → assignment

```mermaid
flowchart TD
  A[External hall request floor + direction] --> B[NearestElevatorStrategy.pick]
  B --> C[Elevator adds to up/down queue]
  C --> D[tick / step moves elevator]
  D --> E[Open door at floor when head matches]
```

### Structure

```mermaid
flowchart TB
  ES[ElevatorSystem] --> E1[Elevator 1]
  ES --> E2[Elevator 2]
  ES --> Strat[NearestElevatorStrategy]
  E1 --> Q[Up/Down queues + state]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `Direction` | `UP`, `DOWN`, `IDLE` |
| `RequestSource` | `EXTERNAL` / `INTERNAL` |
| `Request` | floor + direction + source |
| `Elevator` | state, current floor, up/down request queues, one-step movement |
| `IdleState`, `MovingUpState`, `MovingDownState` | state-pattern behavior for add/move |
| `NearestElevatorStrategy` | choose best elevator for hall call |
| `ElevatorSystem` | singleton facade: request elevator, select floor, step simulation |
| `index.js` | interactive REPL |
| `demo.mjs` | scripted demo |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class ElevatorController {
    +requestElevator()
  }
  class Elevator {
    +move()
    +state
  }
  class ElevatorRequest
  ElevatorController --> Elevator
  ElevatorController --> ElevatorRequest
```

---

## 4. How it works

- Requests are split into two sorted queues per elevator:
  - `upRequests`: ascending floors
  - `downRequests`: descending floors
- While moving up, an elevator drains `upRequests`; when empty, it switches to down (if needed).
- While moving down, it drains `downRequests`; when empty, it switches to up (if needed).
- Hall calls are assigned by `NearestElevatorStrategy`:
  - base score: distance to requested floor
  - penalty if elevator is moving away from request
  - lowest score wins

This keeps motion predictable and reduces zig-zag behavior.

---

## 5. Commands

```bash
cd interviews/11-elevator-system
node index.js
# or npm start
npm run demo
```

REPL commands:
- `hall <floor> <up|down>`
- `cab <elevatorId> <floor>`
- `tick [n]`
- `status`
- `reset`
- `h`, `q`

---

## 6. File reference

| File | Role |
|------|------|
| `Direction.js` | direction enum helpers |
| `RequestSource.js` | request source enum |
| `Request.js` | request model |
| `state/ElevatorStates.js` | state pattern (idle/up/down) |
| `Elevator.js` | elevator core |
| `NearestElevatorStrategy.js` | hall call assignment |
| `ElevatorSystem.js` | singleton system facade |
| `index.js` | terminal simulation |
| `demo.mjs` | scripted walkthrough |
| `package.json` | ESM + scripts |

---

## 7. Notes on Java → JavaScript adaptation

- Java version uses threads (`Runnable`, `ExecutorService`) and observer updates.
- This JavaScript port uses explicit `tick`/`step` for deterministic simulation and easier CLI testing.
- Same conceptual components are preserved: request model, strategy-based assignment, state-driven elevator behavior.

---

Personal practice — adapt freely.
