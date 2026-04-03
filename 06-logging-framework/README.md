# Logging Framework — Low-Level Design (JavaScript)

This folder is a **runnable Node.js** implementation of a **logging framework**: log levels, `LogMessage` with timestamp, pluggable **appenders** (console, file, in-memory “database”), configurable **minimum level** and **formatter**. It follows the same problem framing as [awesome-low-level-design — Designing a Logging Framework](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/logging-framework.md) and aligns with ideas from [DEV — Logging Framework (Singleton, Chain of Responsibility, Observer)](https://dev.to/ahmedadel/low-level-design-logging-framework-n12) and the [TypeScript LoggingFramework sketch](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/LoggingFramework).

---

## 1. Problem statement

Per the reference requirements:

1. Support **multiple log levels** (here: **DEBUG, INFO, WARN, ERROR, FATAL**) with a clear ordering.
2. Each log is a **message** with **level**, **text**, and **timestamp**.
3. Support **multiple output destinations** — **console**, **file**, and a **database** sink (implemented as an **in-memory** store for demo; a real system would execute SQL).
4. **Configuration**: set **minimum level** (messages below it are dropped) and attach **appenders** / **formatter**.
5. **Thread safety**: production systems often use a **queue + lock** or **async writer**; Node’s **single-threaded** event loop avoids cross-thread races for this CLI; see §8 for extensions.
6. **Extensibility**: new levels (adjust ordinals), new appenders (implement `append`), new formatters (implement `format`).

**Out of scope here:** log rotation, structured JSON logging by default, distributed tracing, performance sampling.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Singleton `Logger`:** Single configured pipeline per process (demo uses `getInstance` / `resetInstance`).
- **Filter by level:** `message.level >= minLevel` before any append.
- **Strategy pattern:** **Formatter** turns `LogMessage` → string; **Appenders** are pluggable sinks (console, file, DB).
- **Fan-out:** One log call iterates all appenders (observer-like multi-sink).

### Flow — log one message

```mermaid
flowchart TD
  A[log level, text] --> B{level >= minLevel?}
  B -->|no| Z[Drop]
  B -->|yes| C[Build LogMessage + timestamp]
  C --> D[Formatter.format]
  D --> E[For each Appender]
  E --> F[append line]
```

### Structure

```mermaid
flowchart LR
  L[Logger] --> C[LoggerConfig]
  C --> Fmt[Formatter]
  C --> A1[ConsoleAppender]
  C --> A2[FileAppender]
  C --> A3[DBAppender]
```

---

## 3. Solution shape (what each layer does)

| Piece | Responsibility |
|-------|----------------|
| **`LogLevel`** | Numeric ordinals; **higher = more severe**. A message is emitted if `message.level >= config.minLevel`. |
| **`LogMessage`** | `level`, `message`, `timestamp`. |
| **`LogFormatter` / `DefaultFormatter`** | **Strategy**: `format(LogMessage) → string`. |
| **`ConsoleAppender`**, **`FileAppender`**, **`DatabaseAppender`** | **Output strategies**: `append(formattedLine, msg)`. |
| **`LoggerConfig`** | Holds `minLevel`, `formatter`, and a list of **appenders** (fan-out = **observer-style** multi-sink). |
| **`Logger`** | `log(level, msg)`, `debug` / `info` / … / `fatal`; applies filter, formats once, notifies **all** appenders. |
| **`LogManager`** | **Singleton** `getLogger()` with default **console** + **DEBUG** `minLevel`; **`reset()`** for tests / CLI. |
| **`index.js`** | Interactive REPL to tweak level, add sinks, and print **db** buffer. |
| **`demo.mjs`** | Scripted demo: filter + multiple appenders. |

**Patterns (interview vocabulary):**

- **Singleton** — one `Logger` via `LogManager.getLogger()`.
- **Strategy** — interchangeable **formatters** and **appenders**.
- **Observer** (conceptually) — multiple appenders subscribe to **every** log line that passes the level filter (same as many frameworks’ “appenders list”).
- The [DEV article](https://dev.to/ahmedadel/low-level-design-logging-framework-n12) also discusses **Chain of Responsibility** for level handling; this repo uses a **single ordinal compare** and one chain of **appenders** instead — simpler and matches the [awesome-LLD](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/logging-framework.md) style.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class Logger {
    +log()
  }
  class LogAppender
  class LogFormatter
  class LogLevel
  Logger --> LogAppender
  Logger --> LogFormatter
  Logger --> LogLevel
```

---

## 4. How the JavaScript code works (execution flow)

### 3.1 `Logger.log(level, message)`

1. If `level < config.minLevel`, **return** (no appenders run).
2. Build **`LogMessage`** (timestamp defaults to `new Date()`).
3. `line = config.formatter.format(msg)`.
4. For each **appender**, `append(line, msg)` — console prints, file appends UTF-8, “DB” pushes a row.

### 3.2 Default singleton

`LogManager.getLogger()` creates **`Logger`** + **`LoggerConfig`** with **`minLevel = DEBUG`** and one **`ConsoleAppender`**.

### 3.3 CLI `reset`

`LogManager.reset()` clears the singleton; next `getLogger()` builds a **fresh** default logger.

---

## 5. Commands to run

**Prerequisites:** Node.js (LTS). No npm dependencies.

```bash
cd interviews/06-logging-framework
node index.js
# or
npm start
npm run demo
```

Use a **TTY** for interactive mode when possible.

---

## 6. Interactive CLI (what each command does)

| Command | Action |
|---------|--------|
| `log <LEVEL> <message>` | Log one line (`LEVEL` = debug \| info \| warn \| error \| fatal) |
| `level <LEVEL>` | Set **minimum** level (drops lower-severity messages) |
| `add console` | Add another console appender |
| `add file <path>` | Append to file (default path `logs/app.log` if omitted) |
| `add db` | In-memory database sink |
| `db show [n]` | Show last **n** rows from the **last** `add db` appender |
| `db clear` | Clear that buffer |
| `show` | Print `minLevel` and appender count |
| `reset` | Singleton reset → default console + DEBUG |
| `demo` | Fire sample `debug` … `fatal` lines |
| `h` / `q` | Help / quit |

**Try:** `level warn` then `log debug x` (nothing) then `log error x` (prints).

---

## 7. Non-interactive demo (`demo.mjs`)

`npm run demo` runs **`demo.mjs`**: sets `minLevel` to **INFO**, logs several levels, raises to **ERROR**, then dumps the **DB** buffer. Good for quick verification without typing.

---

## 8. File reference

| File | Role |
|------|------|
| `LogLevel.js` | Ordinals + `parseLogLevel` / `logLevelName`. |
| `LogMessage.js` | Log event DTO. |
| `LogFormatter.js` | `DefaultFormatter`. |
| `ConsoleAppender.js` | `console.log` |
| `FileAppender.js` | `fs.appendFileSync`, mkdir parent |
| `DatabaseAppender.js` | In-memory rows |
| `LoggerConfig.js` | Min level, formatter, appenders |
| `Logger.js` | Core API |
| `LogManager.js` | Singleton `getLogger` / `reset` |
| `index.js` | REPL |
| `demo.mjs` | Scripted demo |
| `package.json` | ESM, `start` / `demo` |
| `logs/.gitignore` | Ignore generated log files |

---

## 9. Interviewer questions — what to answer

**Q: Why singleton for `Logger`?**  
**A:** One global logging entry point per process; avoids conflicting configs. Tests call `reset()` or inject a logger factory.

**Q: How do you add a new sink?**  
**A:** Implement `append(line, msg)` and `config.addAppender(new MySink())`.

**Q: How is thread safety handled?**  
**A:** In **Java** you’d synchronize or use a lock-free queue; in **Node** the main thread runs the CLI; for **Worker threads**, serialize writes or use a dedicated async channel.

**Q: Why not CoR for levels?**  
**A:** Ordinal compare is simpler; CoR is useful when each handler has different rules or side effects — either way, explain trade-offs.

---

## 10. Cross-questions (follow-ups)

| Follow-up | Direction |
|-----------|-----------|
| **Async / non-blocking I/O** | Queue + worker thread or `fs.promises.appendFile` with backpressure. |
| **Structured logging** | JSON formatter; pass `context` object on `LogMessage`. |
| **Sampling** | Wrap `Logger` or filter in `log()`. |
| **Rate limiting** | Decorator on appenders. |

---

## 11. Interview talk track (short)

1. Clarify levels, sinks, format, config, concurrency.
2. **LogMessage** + **filter** + **format** + **fan-out** to appenders.
3. Singleton + Strategy + extensibility.
4. Production: rotation, async I/O, correlation ids.

---

## 12. References

- [DEV — Low Level Design: Logging Framework](https://dev.to/ahmedadel/low-level-design-logging-framework-n12) — Singleton, CoR, Observer discussion.
- [awesome-low-level-design — Designing a Logging Framework (problem)](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/logging-framework.md)
- [TypeScript solution folder — LoggingFramework](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/LoggingFramework)
- [Medium — Low Level Design of Logging Framework](https://medium.com/@say2ankitgupta/low-level-design-of-logging-framework-ffaae7c701ee)

---

Personal practice — adapt freely.
