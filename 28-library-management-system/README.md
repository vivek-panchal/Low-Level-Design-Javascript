# Library management system — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — library](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/library-management-system.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/librarymanagementsystem).

**Books** keyed by **ISBN** with **total copies** and **loaned count**, **members**, **loans** with **due date** and configurable **`maxBooksPerMember`** / **`loanDurationDays`**, **search** by title/author/ISBN, catalog CRUD, member register/unregister.

---

## 1. Problem statement

1. **Add book** by ISBN (unique); optional **copies** default 1.
2. **Update book** metadata; **total copies** cannot drop below **loanedCount**.
3. **Remove book** only if **no active loans**.
4. **Register / unregister member**; unregister blocked if **active loans**.
5. **Borrow:** enforce **max concurrent loans** per member; require **available copy** (`totalCopies - loanedCount > 0`); set **due date** = borrow day + `loanDurationDays`.
6. **Return:** decrement `loanedCount`, remove loan from member, delete loan record.
7. **Search** case-insensitive substring on title/author + ISBN contains.

**Out of scope:** fines, renewals, holds/reservations queue, multi-branch logistics.

---

## 2. Copy accounting

```mermaid
flowchart LR
  B[Book] --> TC[totalCopies]
  B --> LC[loanedCount]
  AV[availableCopies] --> F[totalCopies - loanedCount]
```

---

## 3. Borrow / return sequence

```mermaid
sequenceDiagram
  participant M as Member
  participant L as LibraryManager
  participant BK as Book
  M->>L: borrowBook(memberId, isbn, fromDay)
  L->>L: count active loans < max
  L->>BK: availableCopies > 0
  L->>BK: loanedCount++
  L->>M: push Loan onto activeLoans
  M->>L: returnBook(memberId, loanId)
  L->>BK: loanedCount--
  L->>M: remove loan from member
```

---

## 4. Component structure

```mermaid
flowchart TB
  LM[LibraryManager]
  LM --> BM[Map books by ISBN]
  LM --> MM[Map members]
  LM --> LM2[Map loans]
  CFG[maxBooksPerMember loanDurationDays]
  LM --> CFG
```

---

## 5. Solution shape

| Piece | Role |
|-------|------|
| `LibraryManager` | Singleton facade + policy fields |
| `Book` | ISBN id, `totalCopies`, `loanedCount`, `availableCopies()` |
| `Member` | `activeLoans[]` |
| `Loan` | `memberId`, `isbn`, **due** `YYYY-MM-DD` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class LibraryManager {
    +borrowBook()
    +returnBook()
  }
  class Book
  class Member
  class Loan
  LibraryManager --> Book
  LibraryManager --> Member
  LibraryManager --> Loan
```

---

## 6. How the JavaScript works

1. **Due dates** computed with UTC date arithmetic in `#addDays` from `fromDay` string.
2. **Loans** stored in `LibraryManager.loans` **and** referenced from `Member.activeLoans` for fast per-member checks.
3. **Return** validates `loan.memberId` matches caller.

---

## 7. Commands

```bash
cd interviews/28-library-management-system
npm run demo
npm start
```

---

## 8. File reference

| File | Role |
|------|------|
| `LibraryManager.js` | All operations |
| `entities/Book.js`, `Member.js`, `Loan.js` | Domain |
| `demo.mjs` / `index.js` | Scripted + REPL |

---

## 9. Interview Q&A / extensions

| Topic | Talking point |
|-------|----------------|
| **Fines** | Scheduled job marks `OVERDUE`; fee policy per member tier. |
| **Renewal** | Extend due if no hold queue on that copy. |
| **Barcode** | Copy-level id (same ISBN, many barcodes) instead of single counter. |

---

## 10. Talk track (~60s)

“Books are keyed by **ISBN** with **total** vs **loaned** copies. **Borrow** checks **member limits** and **availability**, then increments **loanedCount** and creates a **loan** with a **due date**. **Return** walks that back. **Search** is a simple filter—production would use a catalog index.”

---

Personal practice — adapt freely.
