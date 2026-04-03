# Online Book Reader — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** version of the classic **“design an online book reader system”** interview exercise. Everything below is described in **JavaScript terms** only: classes, maps, and the terminal UI.

---

## 1. Problem statement

You are asked to model an **online book reader** where:

- A **catalog** holds books (metadata and content).
- **Users** can be registered and treated as “active” in the system.
- A user can **select an active book** and **turn pages forward and backward**.
- **Display** concerns (what appears on screen) are separated from **domain data** (users, books, libraries).

Typical clarifications in an interview:

- Is there one global catalog and **per-user** reading progress? (Usually **yes**: each user has their own progress for the same title.)
- Where does **current page** live? (On a **per-user copy** or reading state, not only on a shared catalog object.)
- Is **Display** a separate component? (Usually **yes**: it reacts to user + active book and updates the view.)

**Out of scope in this project:** payments, DRM, sync across devices, search indexing, rich typography.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Facade `OnlineReaderSystem`:** Coordinates **UserManager**, **Library** (catalog), and **Display**; one place for “set active user/book” and refresh UI.
- **Per-user reading state:** Shelf copies or progress live on **User** (or a dedicated reading session), not only on global `Book`.
- **Display separation:** `Display` reads active user + book and renders **current page** — easy to swap terminal vs web.

### Flow — open book and flip page

```mermaid
sequenceDiagram
  participant U as User
  participant S as OnlineReaderSystem
  participant UM as UserManager
  participant Lib as Library
  participant D as Display
  U->>S: setActiveUser(id)
  S->>UM: find user
  U->>S: openBook(bookId)
  S->>Lib: get book + attach to user shelf
  S->>D: refresh()
  U->>S: nextPage / prevPage
  S->>D: refresh()
```

### Structure

```mermaid
flowchart TB
  O[OnlineReaderSystem] --> UM[UserManager]
  O --> L[Library]
  O --> D[Display]
  UM --> User[User + shelf]
  L --> Book[Book]
```

---

## 3. Reference solution (conceptual) and how this project maps to it

Interview solutions often introduce these roles (names vary):

| Idea | Responsibility |
|------|------------------|
| **Online reader system** | Single entry point: catalog, user registry, “active” users, and wiring **Display** to the current user. |
| **Library** | Stores books by id; **find** / add / remove. |
| **User manager** | Stores **User** instances by id; add / find / remove. |
| **User** | Identity plus a **personal library** (shelf): copies of books the user opened, and which book is **active**. |
| **Book** | Id, title, **details** (short description), and reading position (**current page**) on **that copy**. |
| **Display** | Knows the **active user**, resolves their **active book** from the user’s shelf, and implements **turn page forward / backward** (and refresh hooks). |

**Important design point:** The **global catalog** holds canonical `Book` objects with full **page content**. When a user “opens” a book from the catalog, a **copy** is placed on that user’s **shelf** (`userLib`). Reading progress (`currentPageIndex`) is updated on **that shelf copy**, so two users reading the same title do not overwrite each other’s page.

In this repository:

- **`OnlineReaderSystem`** (`OnlineReaderSystem.js`) is the facade: `library`, `userManager`, `display`, `activeUsers`, and helpers such as `setActiveBook`, `getDisplay`, `openBook`, `closeBook`.
- **`Library`** (`Library.js`) is a `Map` of id → `Book`. The global catalog is constructed with demo data; each **`User`** gets an **empty** `Library` instance for their shelf (`seed: false`).
- **`UserManager`** (`UserManager.js`) holds users by id and supports lookup by **normalized name** for the CLI (`register` / `login`).
- **`User`** (`User.js`) owns `userLib`, `activeBookId`, `setActiveBook`, `getActiveBook`, and bookmarks.
- **`Book`** (`Book.js`) holds `pages` (string array), `details`, and **`currentPageIndex`** on each instance (shelf copy). `cloneForUserShelf()` builds a shelf copy from a catalog book.
- **`Display`** (`Display.js`) implements `setActiveUser`, `displayUser`, `displayBook`, `turnPageForward`, `turnPageBackward`, `gotoOneBased`, and no-op **refresh** hooks (a real app would push to React/SVG; here the **terminal** uses `TerminalView.js`).
- **`PageLayout`** (`PageLayout.js`) only wraps text to a width — pure presentation helper, no app state.

**Note on sample code quality (any language):** Some published solutions have bugs (for example, a **remove user** method that returns the wrong value when a key exists, or conflating “catalog book” with “user’s book” without copying). When you explain your design in an interview, emphasize **clear ownership**: catalog vs shelf copy, and where **page index** is stored.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class OnlineReaderSystem {
    +Library library
    +UserManager userManager
    +Display display
    +openBook()
  }
  class Library {
    +findBook()
  }
  class UserManager {
    +register()
  }
  class User {
    +userLib shelf
    +activeBookId
  }
  class Book {
    +pages
    +currentPageIndex
  }
  class Display {
    +turnPageForward()
    +turnPageBackward()
  }
  OnlineReaderSystem --> Library
  OnlineReaderSystem --> UserManager
  OnlineReaderSystem --> Display
  UserManager --> User
  User --> Book
  Display --> User
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 Startup

1. `node index.js` loads **`OnlineReaderSystem`**.
2. The global **`Library`** seeds a few demo books (`alice`, `lld-notes`, `short`).
3. The user types **`register YourName`** or **`login YourName`**:
   - **`register`** creates a **`User`**, adds them to **`UserManager`**, maps their name for login, calls **`addActiveUser`**, sets **`currentUser`** (for this terminal session).
   - **`login`** finds the user by name and calls **`addActiveUser`**.

### 3.2 Opening a book

1. **`books`** lists ids from **`system.getLibrary().listBooks()`**.
2. **`open <bookId> [page]`** resolves the book from the **catalog**, then calls **`setActiveBook(currentUser, catalogBook)`**:
   - If the user’s shelf does not have that id, **`User.setActiveBook`** adds **`catalogBook.cloneForUserShelf()`** to **`user.userLib`**.
   - **`activeBookId`** is set on the user.
   - **`Display.displayBook(user)`** runs (refresh hooks; terminal redraw uses **`TerminalView`**).

### 3.3 Turning pages

- Commands **`n`** / **`p`** call **`system.getDisplay(currentUser).turnPageForward()`** and **`turnPageBackward()`**.
- Those methods read **`user.getActiveBook()`** (the **shelf** copy) and update **`book.currentPageIndex`** with bounds checks.
- **`g <page>`** calls **`display.gotoOneBased(n)`** (1-based page number).

### 3.4 Bookmarks

- Stored on **`User`** in **`bookmarksByBook`**: book id → set of **0-based** page indices.
- **`mark`** toggles a bookmark for the **current** shelf book id and **`currentPageIndex`**.

### 3.5 Closing

- **`close`** sets **`currentUser.activeBookId = null`** so the UI shows no open book; shelf copies and bookmarks remain in memory for the session.

---

## 5. Commands to run

**Prerequisites:** [Node.js](https://nodejs.org/) (LTS). Use a **real terminal** (TTY); piping stdin into `readline` can be unreliable (same note as other folders in this repo).

From the repo root:

```bash
cd interviews/05-online-book-reader
```

| Command | What it does |
|---------|----------------|
| `node index.js` | Interactive terminal reader (main demo). |
| `npm start` | Same as `node index.js` (see `package.json`). |
| `node demo.mjs` | Non-interactive script: two users, same catalog title, independent progress. |
| `npm run demo` | Same as `node demo.mjs`. |

---

## 6. Interactive demo (terminal UI)

1. Start: `node index.js`.
2. **`register Alice`** — creates user, signs in, registers as active.
3. **`books`** — prints catalog ids (e.g. `alice`, `lld-notes`, `short`).
4. **`open lld-notes`** — opens book; screen shows title, details line, page **1 / N**, and body text.
5. **`n`** / **`p`** — next/previous page (updates **`Display`** + shelf **`Book.currentPageIndex`**).
6. **`g 2`** — jump to page 2 (1-based).
7. **`mark`** — bookmark current page; **`marks`** lists bookmarked pages for this book.
8. **`login Bob`** / **`register Bob`** — switch user (each user has their own shelf and progress).
9. **`open alice`** — same catalog id as another user does not reset their shelf unless you clear data (not implemented); each user’s copy is separate.
10. **`close`** — no active book; **`q`** — exit.

Type **`h`** for inline help.

---

## 7. Non-interactive demo (`demo.mjs`)

`demo.mjs` builds **`OnlineReaderSystem`**, creates two **`User`** instances (Ram and Gopal), adds books from the catalog, and calls **`setActiveBook`**, **`getDisplay(user)`**, **`turnPageForward`**, **`turnPageBackward`** in sequence — useful to show **multi-user** behavior without typing commands.

```bash
npm run demo
```

You should see a short log including **Ram**’s shelf page index after the scripted turns. For the full visual UI, use **`node index.js`**.

---

## 8. File reference

| File | Role |
|------|------|
| `OnlineReaderSystem.js` | Facade: catalog, `UserManager`, `Display`, `activeUsers`, `openBook` / `closeBook`, auth helpers. |
| `UserManager.js` | Store users by id; name lookup for CLI. |
| `Library.js` | `Map` of books; optional demo seed. |
| `Book.js` | Content + `details` + `currentPageIndex`; `cloneForUserShelf()`. |
| `User.js` | `userLib`, `activeBookId`, `setActiveBook`, bookmarks. |
| `Display.js` | Page turns and display hooks (`turnPageForward`, `turnPageBackward`, `gotoOneBased`). |
| `PageLayout.js` | Text wrap only. |
| `TerminalView.js` | ANSI header + `formatReaderScreen(system)`. |
| `index.js` | Readline command loop. |
| `demo.mjs` | Scripted multi-user demo. |
| `package.json` | `"type": "module"`, scripts `start` and `demo`. |

---

## 9. Interview Q&A (short)

**Q: Why both a global `Library` and `user.userLib`?**  
**A:** The catalog is shared; each user’s **shelf** holds **copies** with **per-user** `currentPageIndex`.

**Q: Why not put “current page” only on `Display`?**  
**A:** Display can be stateless if page lives on the **book copy** or a **session** object; here it lives on the **shelf `Book`** so progress survives re-opening the same title without extra stores.

**Q: How would you add persistence?**  
**A:** Serialize users, shelf copies (or last page per `userId + bookId`), and bookmarks; reload on login.

---

## 10. References (external)

- [LeetCode — Design an online book reader system (discussion)](https://leetcode.com/discuss/post/124750/design-an-online-book-reader-system-by-s-g2uq/)
- [Comment thread](https://leetcode.com/discuss/post/124750/design-an-online-book-reader-system-by-s-g2uq/comments/125891/)
- [Object-Oriented Design PDF — Online Book Reader](https://github.com/savitansh/Object-Oriented-Design/blob/master/OnlineBookReader.pdf)

---

Personal practice — adapt freely.
