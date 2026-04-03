# Task Management System — Low-Level Design (JavaScript)

Runnable **Node.js** implementation aligned with [awesome-low-level-design — Designing a Task Management System](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/task-management-system.md) and the [TypeScript TaskManagement](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/TaskManagement) module (`User`, `Task`, `TaskList`, `TaskManagementSystem`, `Comment`, `ActivityLog`, `SortByDueDate`).

---

## 1. Problem statement

From the [problem spec](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/task-management-system.md):

1. **CRUD** tasks (create, update, delete).
2. Tasks have **title**, **description**, **due date**, **priority**, **status**.
3. **Assign** tasks to users; **reminders** (this port adds optional **`reminderAt`** on `Task` + `setReminder` on the system).
4. **Search** and **filter** (by status, priority, assignee; search uses keyword on title/description + **Strategy** sort).
5. **Mark complete** / history — `Task` keeps **`ActivityLog`** entries; `show` in the CLI prints recent activity.
6. **Concurrency** — production code may use concurrent maps / locks; Node’s single-threaded CLI is documented in §7.
7. **Extensible** — new statuses/priorities via enums; new sorting strategies implement `sort(tasks)`.

**No npm dependencies** — ids use Node [`crypto.randomUUID()`](https://nodejs.org/api/crypto.html#cryptorandomuuidoptions) instead of the `uuid` package used in TypeScript.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Singleton `TaskManagementSystem`:** Central registry of users, tasks, lists; orchestrates CRUD, assign, search, sort.
- **Strategy for sort:** e.g. `SortByDueDate` implements `sort(tasks)` — swap strategies without changing callers.
- **Activity log / reminders:** Optional audit trail on `Task`; reminders as timestamps.

### Flow — create and assign task

```mermaid
flowchart TD
  A[createTask] --> B[Task + id]
  B --> C[add to list / index]
  C --> D[assign user?]
  D --> E[notify / activity log]
```

### Structure

```mermaid
flowchart TB
  TMS[TaskManagementSystem] --> U[Users]
  TMS --> T[Tasks]
  TMS --> L[TaskLists]
  TMS --> S[SortStrategy]
```

---

## 3. Solution shape (GitHub-aligned)

| Piece | Responsibility |
|-------|----------------|
| **`TaskStatus`** | `TODO`, `IN_PROGRESS`, `DONE`, `BLOCKED` |
| **`TaskPriority`** | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| **`User`** | `id`, `name`, `email` |
| **`Comment`** | `content`, `author`, `timestamp` |
| **`ActivityLog`** | `action`, `performedBy`, `timestamp` |
| **`Task`** | Fields + `addComment`, `updateStatus`, `updatePriority`, `assignUser`, `setDueDate`, `setDescription`, `setReminderAt`, `getHistory` |
| **`TaskList`** | Named list containing tasks |
| **`TaskManagementSystem`** | **Singleton** — `createUser`, `createTaskList`, `createTask`, `getTaskById`, updates, `assignTask`, `addComment`, `searchTasks` + **`SortByDueDate`**, filters, `deleteTask`, `setReminder` |
| **`SortByDueDate`** | **Strategy** — sort by due date ascending |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class TaskManagementSystem {
    +createTask()
    +search()
  }
  class Task
  class TaskList
  class SearchStrategy
  TaskManagementSystem --> Task
  TaskManagementSystem --> TaskList
  TaskManagementSystem --> SearchStrategy
```

---

## 4. How the JavaScript code works

1. **`getInstance()`** returns the singleton; **`resetInstance()`** clears it (CLI `reset`).
2. **`createTask`** validates **task list** and **creator user**, builds **`Task`**, stores in **`_tasks`** and **`TaskList.addTask`**.
3. **`searchTasks(keyword, strategy)`** filters by substring on title/description, then **`strategy.sort`** (in-place array sort).
4. **`deleteTask`** removes from the global map only (same as the reference — list objects may still hold references; noted in CLI).

---

## 5. Commands to run

```bash
cd interviews/09-task-management-system
node index.js
# or npm start
npm run demo
```

---

## 6. CLI overview

See **`h`** in the REPL. Typical flow: **`user add`** → **`list create`** → **`task create`** (first user is creator) → **`assign`**, **`status`**, **`search`**, **`show`**.

---

## 7. File reference

| File | Role |
|------|------|
| `id.js` | `randomUUID()` wrapper |
| `TaskStatus.js` / `TaskPriority.js` | Enums + parsers |
| `User.js`, `Comment.js`, `ActivityLog.js` | Domain objects |
| `Task.js` | Aggregate + history |
| `TaskList.js` | Project / list |
| `SortingStrategy/SortByDueDate.js` | Search result ordering |
| `TaskManagementSystem.js` | Singleton API |
| `index.js` | Terminal shell |
| `demo.mjs` | Scripted demo (TS parity) |
| `package.json` | ESM |

---

## 8. Interviewer Q&A (short)

**Q: Why singleton?**  
**A:** One application-wide registry of users/tasks/lists; `resetInstance` for tests.

**Q: Strategy pattern?**  
**A:** Pluggable sort for search results (`SortByDueDate`; add `SortByPriority` similarly).

**Q: Thread safety?**  
**A:** Java uses `ConcurrentHashMap`; here single-threaded; for servers, **per-tenant lock** or **DB transactions**.

---

## 9. References

- [Problem — task-management-system.md](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/task-management-system.md)
- [TypeScript — TaskManagement](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/TaskManagement)

---

Personal practice — adapt freely.
