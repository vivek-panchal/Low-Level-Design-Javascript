# Tic Tac Toe — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** implementation of the classic **two-player Tic Tac Toe** LLD exercise. Descriptions below use **JavaScript / ESM** only: classes, deque-style turn order, and a small terminal loop.

---

## 1. Problem statement

Design a **two-player** game on a **3×3** grid:

- Players **X** and **O** **alternate** turns.
- A **valid move** places a piece on an **empty** cell **inside the grid**.
- **Three in a row** (row, column, or diagonal) wins the game.
- If the board is **full** and there is **no winner**, the game is a **draw** (tie).
- **Invalid moves** (bad coordinates, occupied cell) must be **rejected** and the **same player** must move again.

**Typical interview clarifications:**

- Grid size fixed at **3×3** or generalized to **N×N** / **K-in-a-row**?
- Who starts (**X** first is conventional)?
- Input format (here: **`row,column`** with **0-based** indices)?

**Out of scope in this project:** network play, timers, AI opponent, undo (see cross-questions for extensions).

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Separation of concerns:** `Board` owns grid state and validation; `TicTacToeGame` owns **turn order** (deque) and **win / tie** detection; `PieceType` / `PlayingPiece` model X vs O.
- **Turn queue:** After a **valid** move, the current player goes to the **back** of the deque; after an **invalid** move, **`unshift`** the same player to the **front** so they move again without handing the turn away.
- **Win detection:** After each placement, check only the **row**, **column**, and **two diagonals** through `(row, col)` — sufficient for 3×3 and scales to N×N with loops.

### Flow — one turn

```mermaid
flowchart TD
  A[Pop player from front of deque] --> B{Valid row,col integers?}
  B -->|no| R[unshift same player]
  R --> A
  B -->|yes| C{Board.addPiece succeeds?}
  C -->|no| R
  C -->|yes| W{Winner in row/col/diag?}
  W -->|yes| WIN[End — winner]
  W -->|no| F{Any free cell?}
  F -->|no| TIE[End — tie]
  F -->|yes| N[push player to back — next turn]
  N --> A
```

### Object relationships

```mermaid
flowchart TB
  G[TicTacToeGame]
  B[Board]
  P1[Player + X]
  P2[Player + O]
  G --> B
  G --> P1
  G --> P2
```

---

## 3. Solution shape (what each layer does)

| Piece | Responsibility |
|-------|----------------|
| **`Board`** | Owns the grid; validates bounds and empty cells; exposes **`getPieceType(row, col)`** and **`getSize()`** so callers do not depend on raw array shape. |
| **`PlayingPiece` / `PieceType`** | Symbol for X and O (`PieceType.js` + small subclasses). |
| **`Player`** | Identity (`userId`) + that player’s piece. |
| **`TicTacToeGame`** | Turn order (**deque**), calls `Board.addPiece`, runs **win** check after each valid move, detects **tie**. |
| **`index.js`** | `readline` only; passes **`askLine`** into **`startGame(askLine)`** so the core is testable without stdin. |

**Design choice:** After a **valid** move, the current player goes to the **back** of the queue (next player’s turn). After an **invalid** move, the current player is put **back at the front** so they retry — same idea as `removeFirst` / `addLast` in Java-style samples.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class TicTacToeGame {
    +Board board
    +playMove()
    +startGame()
  }
  class Board {
    +addPiece()
    +getPieceType()
  }
  class Player {
    +userId
    +piece
  }
  class PlayingPiece
  class PieceType
  TicTacToeGame --> Board
  TicTacToeGame --> Player : deque turns
  Player --> PieceType
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Startup

1. Run **`node index.js`** (or **`npm start`**).
2. **`index.js`** creates **`TicTacToeGame`**, then calls **`await game.startGame(askLine)`** where **`askLine`** wraps **`readline.question`**.

### 3.2 One turn

1. The game **`shift()`**s the current **`Player`** from the front of the deque.
2. It prompts: **`Player: <id> Enter row,column:`** (e.g. **`1,1`** for center).
3. The line is split on **`,`**; **`row`** and **`col`** must be integers.
4. **`Board.addPiece(row, col, piece)`** checks bounds and empty cell.
5. If the move fails, the same player is **`unshift()`**ed back and the loop continues.
6. If the move succeeds, **`isThereWinner(row, col, pieceType)`** checks that row, column, and both diagonals through **`(row, col)`**.
7. If win → return winner id/symbol. If no win but **no free cells** → **tie**. Else **`push`** the current player to the back (next player’s turn).

### 3.3 Tie handling

If there are **no free cells** before advancing turn, the game returns a tie (avoids deque edge cases on a full board).

---

## 5. Commands to run

**Prerequisites:** Node.js (LTS). Prefer a **real TTY**; piping stdin into `readline` can be flaky.

```bash
cd interviews/01-tic-tac-toe
node index.js
# or
npm start
```

There is no command shell — you only respond to prompts. Moves use **`row,column`** with **0-based** indices (e.g. **`0,0`** corner, **`1,1`** center).

---

## 6. What you will see (demo)

1. The game prints the board and asks **`Player: … Enter row,column:`**.
2. Enter two integers separated by a comma (optional spaces).
3. After each valid move, the board redraws and the **other** player is prompted.
4. On win or tie, the function returns and **`index.js`** prints **`Game winner is : …`**.

---

## 7. File reference

| File | Responsibility |
|------|----------------|
| `PieceType.js` | Frozen enum-style object: `X`, `O`. |
| `PlayingPiece.js` | Base piece + `PlayingPieceX` / `PlayingPieceO`. |
| `Player.js` | `userId` + reference to that player’s `PlayingPiece`. |
| `Pair.js` | `(row, col)` for `getFreeCells()` (common LLD naming). |
| `Board.js` | Grid, validation, `getPieceType(r,c)`, `getSize()`, printing. |
| `TicTacToeGame.js` | Init players/board, deque loop, win/tie, `startGame(askLine)`. |
| `index.js` | `readline` + `main()`. |
| `package.json` | `"type": "module"`, `npm start` → `node index.js`. |

---

## 8. Interviewer questions — what to answer

**Q: Who validates the move?**  
**A:** `Board.addPiece` checks bounds and empty cell; the game enforces turn order before calling the board.

**Q: How do you handle invalid input?**  
**A:** Parse two integers; if bad or move illegal, do not advance turn; **`unshift`** the same player so they stay current.

**Q: How do you detect a win?**  
**A:** After placing at `(row,col)`, check that row, column, and both diagonals for a full line of the current symbol.

**Q: Why a deque / queue for players?**  
**A:** Same idea as `removeFirst` / `addLast` in Java: after a valid move the player goes to the back; after invalid, put them back at the front.

**Q: How would you extend to N×N or K-in-a-row?**  
**A:** Parameterize size and win length; win checks become loops over lines of length K (or Strategy per line type).

---

## 9. Cross-questions (follow-ups)

| They may ask | You say |
|--------------|---------|
| **Thread safety** | For a web game, one lock per `Game` or serialize moves per room; JS is single-threaded for this CLI. |
| **Undo** | Command pattern: push move commands, `undo()` pops and reverses board + turn. |
| **AI opponent** | `MoveStrategy` interface; minimax or random implementation. |
| **Why not one giant class?** | Split **state** (board) from **rules/flow** (game) for testing and reuse. |
| **Expose `board[][]`?** | Prefer **`getPieceType`** so callers don’t couple to storage shape. |

---

## 10. Interview talk track (short)

1. Clarify grid size, win rule, move format, who starts.
2. Entities: `Board`, `Player`, pieces; game owns turn order and win detection.
3. Invalid move: do not swap player.
4. Extensions: N×N, AI, undo.

---

## 11. References

- [LeetCode-style LLD discussion (similar class names)](https://leetcode.com/discuss/post/5603649/tictactoe-full-working-code-lld-by-anony-31ek/)

---

Personal interview practice — adapt freely.
