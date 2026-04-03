# Snake & Ladder — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** implementation of **Snakes and Ladders**: jump map, dice, multiple players, and configurable snakes/ladders. Everything below is in **JavaScript / ESM** terms.

---

## 1. Problem statement

Model a board game with:

- Cells **1–N** (here **N = 100** by default).
- **Snakes**: land on head → slide to tail (**start > end**).
- **Ladders**: land on bottom → climb to top (**start < end**).
- **Two or more players**; turns in **round-robin** order.
- **Dice** rolls in **[1, 6]** (inclusive).
- **Extra turn** when the player rolls a **6** (same player rolls again in the same turn sequence).
- **Exact finish**: you must land **exactly on N**; if `position + roll > N`, the piece **does not move** for that roll.
- **Multiple players** may share the same cell.

**Typical interview clarifications:**

- Does rolling **6** always grant another roll even after a “no move” overshoot? (This implementation follows the rules encoded in **`Game.js`** — confirm with the interviewer if they want a variant.)
- Can two snakes/ladders start on the same cell? (Here: **duplicate start keys are rejected** when building the board.)

**Out of scope:** persistence, network multiplayer, animated UI.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Board as source of truth:** Cells are normal, ladder **start→end**, or snake **head→tail**; dice drives movement.
- **Jump application:** After advancing by dice, if the landing cell has a jump, move again in one turn (classic rule).
- **Win condition:** Exact landing on last cell; overshoot means **no move** (or variant — document in interview).

### Flow — one turn

```mermaid
flowchart TD
  A[Roll dice 1–6] --> B[Compute next position]
  B --> C{Overshoot last cell?}
  C -->|yes| D[Stay — same player if no extra turn rule]
  C -->|no| E[Move piece]
  E --> F{Ladder or snake at cell?}
  F -->|yes| G[Apply jump]
  F -->|no| H{Reached finish?}
  G --> H
  H -->|yes| WIN[Game over]
  H -->|no| I{Rolled 6?}
  I -->|yes| A
  I -->|no| J[Next player]
  J --> A
```

### Structure

```mermaid
flowchart LR
  Game[SnakeAndLadderGame] --> Board[Board]
  Game --> Dice[Dice]
  Board --> Cell[Cells + jumps]
```

---

## 3. Solution shape (what each layer does)

| Piece | Responsibility |
|-------|----------------|
| **`BoardEntity`** | Base; **`Snake`** and **`Ladder`** validate **start/end** relationships. |
| **`Board`** | **`Map<start, end>`** for O(1) jump lookup; **`getFinalPosition`** applies chained jumps with a **cycle guard**. |
| **`Dice`** | **`roll()`** in `[min, max]` — easy to mock in tests. |
| **`Player`** | Name + **mutable position** (starts at **0** = “before cell 1”). |
| **`Game`** | Player queue, **`takeTurn`** (roll → overshoot check → jumps → win), **`play()`** auto-runs turns with logging. |
| **`index.js`** | Collects snake/ladder definitions and player names, builds **`Board`** + **`Game`**, calls **`game.play()`**. |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class Game {
    +play()
  }
  class Board {
    +cells jump map
  }
  class Dice {
    +roll()
  }
  class Player {
    +position
  }
  Game --> Board
  Game --> Dice
  Game --> Player
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Startup (`index.js`)

1. Prompts for **number of snakes** and **number of ladders**.
2. For each snake/ladder, asks for **start** and **end** (validated with **`validateSnake`** / **`validateLadder`**).
3. Prompts for **player count** and **each player’s name**.
4. Constructs **`Board`** with the jump map and **`Game`** with **`Dice`** + **`Player`** instances.
5. Calls **`game.play()`**, which loops until **`_winner`** is set.

### 3.2 One turn (`Game.takeTurn`)

1. Roll dice.
2. If **`position + roll > boardSize`**, **no move** (overshoot rule).
3. Else advance position, then resolve **`board.getFinalPosition`** (snakes/ladders may chain).
4. If position **equals board size** → declare winner.
5. If dice showed **6**, return **`true`** so the **same** player takes another turn; otherwise **`false`** for next player.

### 3.3 Jump resolution (`Board.getFinalPosition`)

Follows **`start → end`** entries until no mapping exists or a **cycle** is detected (visited set).

---

## 5. Commands to run

**Prerequisites:** Node.js (LTS). Use a **real terminal**; piping stdin often only satisfies the first prompts.

```bash
cd interviews/02-snake-and-ladder
node index.js
# or
npm start
```

There is no fixed command vocabulary — you answer **numeric and text prompts** (counts, start/end pairs, names). After setup, the program runs **automatically** and prints each roll and move.

---

## 6. What you will see (demo)

1. Questions for snake/ladder **counts** and each **(start, end)** pair.
2. **Player names** and automatic **dice rolls** with position updates.
3. Messages when a player hits a snake or ladder (via final position).
4. A **winner** announcement when someone lands exactly on **100** (or configured `boardSize`).

---

## 7. File reference

| File | Responsibility |
|------|----------------|
| `GameStatus.js` | Lifecycle enum (used where status is tracked). |
| `Player.js` | Name + mutable position (starts at **0**). |
| `BoardEntity.js` | `Snake`, `Ladder` (+ shared validation). |
| `Dice.js` | `roll()` inclusive random in `[min,max]`. |
| `Board.js` | Jump map, duplicate-start guard, `getFinalPosition` with cycle guard. |
| `Game.js` | Player queue, `takeTurn`, `play()`, winner handling. |
| `index.js` | Readline setup + `Game` construction + `play()`. |
| `package.json` | ESM, `npm start`. |

---

## 8. Interviewer questions — what to answer

**Q: Where do snakes/ladders live?**  
**A:** In a **map from cell number to destination**; one lookup per hop, then chain until no key or cycle detected.

**Q: First move safety?**  
**A:** Not required here (unlike Minesweeper); pieces start at 0.

**Q: Overshoot rule?**  
**A:** If `position + roll > 100`, **no position change**; clarify with interviewer whether a “wasted” roll still chains extra turns on 6.

**Q: Why subclass Snake vs Ladder?**  
**A:** Same data (start/end) but **different validation** — could be one class + type enum instead.

**Q: How do you extend to variable board size?**  
**A:** Pass `boardSize` into `Board`/`Game`; win cell becomes `boardSize`; jump map unchanged.

---

## 9. Cross-questions (follow-ups)

| Follow-up | Direction |
|-----------|-----------|
| **Two snakes same head** | Invalid config; we **throw** on duplicate `start` in `Board`. |
| **Infinite bounce** | Cycle guard in `getFinalPosition`. |
| **Undo** | Command pattern per move (roll + before/after position). |
| **Deterministic dice** | Inject `Dice` or `() => number` for tests. |
| **Web / concurrency** | One `Game` instance per room; mutex/queue on `takeTurn`. |

---

## 10. Interview talk track (short)

1. Clarify board size, exact finish, extra turn on 6, overshoot.
2. Entities: `Board` (jump map), `Player`, `Dice`, `Game` loop.
3. `getFinalPosition` with cycle detection.
4. Extensions: variable size, undo, injected randomness.

---

## 11. References

- [AlgoMaster — Design Snake and Ladder](https://algomaster.io/learn/lld/design-snake-and-ladder)
- [Swati Jha — Snakes and Ladders LLD](https://swatijha.hashnode.dev/snakes-and-ladders-low-level-design)

---

Personal interview practice — adapt freely.
