# Chess game — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — chess](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/chess-game.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/chessgame).

**8×8 board**, **16 pieces per side**, **legal move generation** with **check filtering**, **checkmate** and **stalemate** detection, **pawn promotion** (defaults to queen). **Out of scope in this LLD:** castling, en passant, draw by repetition / 50-move — easy extensions in `chessRules.js`.

---

## 1. Problem statement

1. Standard piece movement: **pawn** (push + diagonal capture + double start), **knight**, **bishop**, **rook**, **queen**, **king**.  
2. Two players; **alternating turns**.  
3. Reject moves that leave **own king in check**.  
4. Detect **checkmate** (in check + no legal moves) and **stalemate** (not in check + no legal moves).  
5. **Pawn promotion** on last rank (API defaults to **QUEEN**).

---

## 2. Diagrams

### Move pipeline

```mermaid
flowchart LR
  M[makeMove] --> L[generateLegalMoves]
  L --> P[generatePseudoLegalMoves]
  P --> F[Filter: clone + apply + !isInCheck]
```

### Game status

```mermaid
stateDiagram-v2
  [*] --> IN_PROGRESS
  IN_PROGRESS --> WHITE_WIN_CHECKMATE: black stalemated in check
  IN_PROGRESS --> BLACK_WIN_CHECKMATE: white stalemated in check
  IN_PROGRESS --> STALEMATE: side to move no moves not in check
```

---

## 3. Solution shape

| Piece | Role |
|-------|------|
| `ChessGameService` | Singleton facade, turn, status, `makeMove` |
| `Board` | 8×8 grid, `startingPosition`, `findKing` |
| `Piece` | `type`, `color`, `hasMoved` |
| `chessRules.js` | `generateLegalMoves`, `isInCheck`, `isSquareAttacked`, `applyMove` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class ChessGameService {
    +makeMove()
    +getStatus()
  }
  class Board
  class Piece
  class ChessRules <<module>>
  ChessGameService --> Board
  Board --> Piece
  ChessGameService ..> ChessRules : uses
```

---

## 4. Coordinates

- **Row `0`** = Black’s back rank (rank 8); **row `7`** = White’s back rank (rank 1).  
- **Col `0`** = a-file … **col `7`** = h-file.  
- White pawns start on **row 6**, move toward **decreasing** row.

---

## 5. Commands

```bash
cd interviews/31-chess-game
npm run demo
npm start
```

REPL: `move fromR fromC toR toC`, `legal r c`, `check`, `reset`, `q`.

---

## 6. File reference

| File | Role |
|------|------|
| `ChessGameService.js` | Facade |
| `Board.js` | Grid + setup |
| `chessRules.js` | Attacks, pseudo-legal, legal, apply |
| `entities/Piece.js` | Domain piece |
| `enums/*` | Colors, types, status |
| `demo.mjs` / `index.js` | Scholar’s mate demo + REPL |

---

## 7. Interview Q&A

| Topic | Talking point |
|-------|----------------|
| **Castling** | King/rook unmoved, path unattacked, extend `pseudoMovesForPiece`. |
| **Perf** | Bitboards in engines; interview LLD stays grid + lists. |
| **Undo** | Command stack for UI takeback. |

---

## 8. Talk track (~60s)

“I keep **board state** separate from **rules**. Each turn I generate **pseudo-legal** moves per piece, then drop any that leave the **friendly king in check**. **Checkmate** is ‘opponent in check and zero legal moves’; **stalemate** is the same with **no check**. **Pawns** promote on the last rank; I default to **queen** like many UIs.”

---

Personal practice — adapt freely.
