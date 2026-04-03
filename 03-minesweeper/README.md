# Minesweeper — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** implementation of **classic Minesweeper**: grid, mines, reveals, flags, flood fill, and difficulty presets. Descriptions use **JavaScript / ESM** only.

---

## 1. Problem statement

Design **single-player Minesweeper** on a **2D grid**:

- Some cells contain **mines**; others are **safe**.
- **Reveal** a cell: if it is a mine → **lose**; otherwise show **0–8** (count of adjacent mines).
- If the count is **0**, **cascade**: automatically reveal connected safe cells (typically 8-connected) until non-zero borders or the grid edge.
- **Flag** / **unflag** suspected mines; **flagged cells cannot be revealed** until unflagged.
- **First reveal** is always **safe**: mines are placed **only after** the first successful reveal, excluding that cell and its **8 neighbors** from mine placement.
- **Win** when every **non-mine** cell is **revealed** (mines may remain hidden).
- **Difficulty presets** (common): Easy **9×9 / 10**, Medium **16×16 / 40**, Hard **16×30 / 99**.

**Session stats (this project):** games played, wins, losses, win rate.

**Out of scope:** timer, undo, save/resume (common interview trim).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Deferred mine placement:** Mines are placed **after** the first reveal so the first click is always safe (exclude clicked cell + 8 neighbors).
- **Reveal:** If mine → lose; else show count; if **0** → **BFS/DFS flood fill** through safe neighbors.
- **Win:** All non-mine cells revealed; flags are optional UX hints.

### Flow — reveal cell

```mermaid
flowchart TD
  A[User reveals r,c] --> B{Flagged?}
  B -->|yes| X[Reject or no-op]
  B -->|no| C{First reveal?}
  C -->|yes| D[Place mines excluding safe zone]
  C -->|no| E{Cell is mine?}
  D --> E
  E -->|yes| L[LOST]
  E -->|no| F[Show count]
  F --> G{Count = 0?}
  G -->|yes| H[Flood fill neighbors]
  G -->|no| I[Check win]
  H --> I
  I --> J{All safe revealed?}
  J -->|yes| WON[WON]
  J -->|no| K[Continue]
```

### Structure

```mermaid
flowchart TB
  G[MinesweeperGame] --> Board[Board]
  Board --> Cell[Cell grid]
  G --> Stats[GameStats]
```

---

## 3. Solution shape (what each layer does)

| Piece | Responsibility |
|-------|----------------|
| **`Cell`** | Per-cell state: mine flag, revealed, flagged, **`adjacentMines`** (after placement). |
| **`Board`** | Grid construction, **deferred mine placement**, **reveal** (with flood fill), **toggle flag**, **win** check. |
| **`Difficulty`** | Presets: rows, cols, mine count; **`getDifficulty(name)`**. |
| **`GameStatus`** | `PLAYING` \| `WON` \| `LOST`. |
| **`GameStats`** | Cross-game counters and **win rate**. |
| **`MinesweeperGame`** | Facade: delegates to **`Board`**, updates status and stats on endgame. |
| **`TerminalView`** | ANSI rendering of the grid and status line. |
| **`index.js`** | Command loop: **`r`**, **`f`**, **`n`**, **`h`**, **`q`**. |

**Key algorithm:** **Iterative stack-based flood fill** for zero-cells (avoids deep recursion on large boards).

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class MinesweeperGame {
    +reveal()
    +toggleFlag()
  }
  class Board {
    +cells
  }
  class Cell
  MinesweeperGame --> Board
  Board --> Cell
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Startup

1. Run **`node index.js`**; choose **easy** / **medium** / **hard** (or default).
2. **`MinesweeperGame`** constructs **`Board`** from **`Difficulty`** and resets **`GameStatus`** to **`PLAYING`**.

### 3.2 First reveal

1. Until the first successful **reveal**, mines are **not** placed (flags may still be toggled).
2. On first reveal on cell **C**, the board samples **`mineCount`** positions from all cells **outside** the **3×3** neighborhood of **C**.
3. Neighbor counts are computed for every cell.

### 3.3 Later reveals

1. If cell is **flagged** → reject.
2. If **mine** → **LOST**.
3. Else mark **revealed**; if count **> 0**, stop local cascade.
4. If count **=== 0**, **flood fill**: stack of cells to visit; for each 8-neighbor, if not revealed, not flagged, not mine, reveal and push if zero.

### 3.4 Win / loss / stats

1. After each reveal, if all non-mines are revealed → **WON**.
2. On **WON** or **LOST**, **`GameStats`** increments **played** and **wins** or **losses**.

---

## 5. Commands to run

**Prerequisites:** Node.js (LTS). Terminal with **UTF-8** and **ANSI colors** (macOS / Linux / modern Windows Terminal).

```bash
cd interviews/03-minesweeper
node index.js
# or
npm start
```

No npm dependencies.

---

## 6. Terminal commands (what each does)

Coordinates are **0-based**: **row** first, then **col**.

| Command | Action |
|---------|--------|
| `r <row> <col>` | **Reveal** cell |
| `f <row> <col>` | **Toggle flag** |
| `n` | **New game** (same difficulty) |
| `n medium` | New game with chosen preset (`easy` / `medium` / `hard`) |
| `h` | Help |
| `q` | Quit |

After each command the screen **redisplays**: mines left (mines − flags), colored numbers, hidden cells as **`·`**, flags as **`⚑`**, mines visible when the game ends.

---

## 7. What you will see (demo)

1. Pick difficulty at the **`Difficulty [easy]:`** prompt.
2. Use **`r 0 0`** (or any cell) for first reveal — safe zone around that click has no mines.
3. Use **`f r c`** to mark suspected mines; **`r`** on a flagged cell is blocked until **`f`** again.
4. Clear all non-mine cells to **win**; hit a mine to **lose**. **`n`** starts a new round; stats accumulate across games in the same session.

---

## 8. File reference

| File | Responsibility |
|------|----------------|
| `Difficulty.js` | Easy / medium / hard presets + `getDifficulty(name)`. |
| `Cell.js` | Mutable cell: mine, revealed, flagged, adjacent mine count. |
| `Board.js` | Validation, deferred placement, reveal, toggle flag, check win, flood fill. |
| `GameStatus.js` | `PLAYING` / `WON` / `LOST`. |
| `GameStats.js` | Cross-game `played`, `wins`, `losses`, `winRate`. |
| `MinesweeperGame.js` | Orchestrates board + status + stats; CLI API. |
| `TerminalView.js` | ANSI rendering of board + status line. |
| `index.js` | Readline command parser and game loop. |
| `package.json` | ESM, `npm start`. |

---

## 9. Interviewer questions — what to answer

**Q: Why place mines after the first click?**  
**A:** Guarantees the first revealed cell and its neighbors are never mines — classic UX; placement uses the known safe region.

**Q: What if the user flags before revealing?**  
**A:** Mines still are not placed until first reveal; flags are allowed first.

**Q: How does the zero cascade work?**  
**A:** Stack/BFS: expand from a `0` cell to unrevealed, unflagged, non-mine neighbors until done.

**Q: Win condition?**  
**A:** Every **non-mine** cell revealed.

**Q: Separation of concerns?**  
**A:** `Board` = grid rules; `MinesweeperGame` = session + stats; view = presentation only.

---

## 10. Cross-questions (follow-ups)

| They may ask | You say |
|--------------|---------|
| **Chord / double-click** | After adjacent flags match the number, reveal the rest — extra state checks. |
| **Undo** | Command pattern: stack of `{type, row, col, prior flags/revealed}`. |
| **Timer** | Observer on first reveal → start clock. |
| **Server / multiplayer** | One `Game` per session; lock per game id on mutate. |
| **Recursion vs stack** | Iterative flood fill avoids stack overflow on large boards. |
| **Invalid mine count** | Validated in `Board` constructor. |

---

## 11. Interview talk track (short)

1. Clarify presets, first-click safety, flag vs reveal, win/lose, stats.
2. Entities: `Cell`, `Board`, `Game`; mines after first click.
3. Reveal: iterative cascade for zeros; block reveal on flags.
4. Extensions: chord, undo, timer.

---

## 12. References

- [AlgoMaster — Design Minesweeper](https://algomaster.io/learn/lld/design-minesweeper)

---

Personal practice — adapt freely.
