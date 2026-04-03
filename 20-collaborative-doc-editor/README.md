# Collaborative document editor (Google Docs style) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with common interview narratives and primers such as [System Design School — collaborative editing](https://systemdesignschool.io/problems/google-doc/solution), [LLDCoding — Google Docs LLD pitfalls](https://www.lldcoding.com/design-lld-a-real-time-collaborative-document-editing-platform-like-google-docs-machine-coding), and [Scalabrix — real-time collaborative editing](https://scalabrix.medium.com/designing-a-real-time-collaborative-document-editing-platform-163c2084c98f).

This folder is **single-process** and **in-memory** (no WebSocket server, Redis, or object store), but **class boundaries** mirror production: **sequencing + OT-style transforms**, **append-only op log**, **ephemeral presence**, **permission roles**, **revision snapshots**, and an in-process **broadcaster** standing in for pub/sub fan-out.

---

## 1. Problem statement

Design the core of a collaborative editor where:

1. **Documents** — create, title, durable string content, monotonic **head sequence** (last applied server op).
2. **Real-time edits** — submit insert/delete operations; **stale base sequence** from one client is **transformed** against ops already ordered on the server so all collaborators **converge** to the same string.
3. **Sharing** — **OWNER**, **EDITOR**, **VIEWER**; grant/revoke (owner only).
4. **Presence** — **cursor / selection** as ephemeral, TTL-style state (not written to the document store).
5. **Version history** — **named snapshots**; **restore** rewinds content and **truncates** the operational log to the snapshot sequence (simplified but interview-clear).
6. **Fan-out** — after each applied op, **subscribers** receive an event (substitute for WebSocket gateway + message broker).

**Non-goals here:** full client-side OT loop, CRDTs, binary attachments, offline sync, durable WS auth, global scale-out.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Facade:** `CollaborativeDocService` is the single entry API (like other exercises in this repo).
- **CollaborationEngine + OtTransformer:** server is the **ordering point**; each incoming op carries **`baseSeq`** (document head the client saw). Every log entry with **`seq > baseSeq`** is applied as a transform against the pending op (**forward OT** for insert/delete on a string).
- **Operation log:** append-only list per document; **restore** drops suffix ops so the log stays consistent with content.
- **CollaborationBroadcaster:** observer-style **pub/sub** per `documentId` (real systems: topic per doc, many gateway instances).
- **PresenceService:** separate from the edit path — **low priority**, **best-effort**, easy to swap for Redis + TTL.

### Sequence — submit operation (transform + persist + fan-out)

```mermaid
sequenceDiagram
  participant C as Client
  participant S as CollaborativeDocService
  participant E as CollaborationEngine
  participant L as Op log
  participant B as Broadcaster
  C->>S: submitOperation(docId, userId, baseSeq, op)
  S->>S: permission (EDITOR+)
  S->>E: commit(docId, userId, op, baseSeq, content)
  loop each log entry with seq greater than baseSeq
    E->>E: OtTransformer.transform(pending, applied)
  end
  E->>L: append transformed op (new seq)
  E-->>S: new content + seq
  S->>B: publish(operation)
  B-->>C: other collaborators receive event
```

### Structure diagram

```mermaid
flowchart TB
  CDS[CollaborativeDocService Facade]
  CDS --> DR[DocumentRepository]
  CDS --> RR[RevisionRepository]
  CDS --> CE[CollaborationEngine]
  CE --> OT[OtTransformer]
  CDS --> PS[PresenceService]
  CDS --> CB[CollaborationBroadcaster]
  DR --> D[Document + roles]
  RR --> RV[Revision snapshots]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|------------------|
| `CollaborativeDocService` | Permissions, orchestration, revisions, presence, subscribe API |
| `Document` | Content, `headSeq`, collaborator roles |
| `CollaborationEngine` | Transform pipeline, apply op to string, append log, truncate on restore |
| `OtTransformer` | Forward transform pairs: insert/insert, insert/delete, delete/insert, delete/delete |
| `CollaborationBroadcaster` | In-process subscriber fan-out |
| `PresenceService` | Ephemeral cursor map per document |
| `Revision` / `RevisionRepository` | Point-in-time content + seq |
| `DocumentRepository` | In-memory document store |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class CollaborativeDocService {
    +applyEdit()
    +presence()
  }
  class Document {
    +revisions
  }
  class EditOperation
  class UserSession
  CollaborativeDocService --> Document
  CollaborativeDocService --> EditOperation
  CollaborativeDocService --> UserSession
```

---

## 4. How the JavaScript works

1. **createDocument** stores a `Document`; optional initial text is one **INSERT** at `0` with `baseSeq = 0` so the first revision has a proper **seq**.
2. **submitOperation** checks role (**OWNER** and **EDITOR** can write). The engine **replays transforms** for all server ops after `baseSeq`, then **applies** the result to the string.
3. **Tie-breaking** for two inserts at the same index uses **(server `seq`, `userId`)** vs **(`baseSeq`, `userId`)** so ordering is deterministic.
4. **recordRevision** copies current content and `headSeq`. **restoreRevision** sets document state and **truncates** the op log to `seq <= revision.seq`.
5. **subscribe** registers a callback; production would attach this to **WebSocket** send per connected collaborator.

---

## 5. Commands

```bash
cd interviews/20-collaborative-doc-editor
npm run demo
npm start
```

---

## 6. What you will see

### `npm run demo`

- Creates a document, grants **Bob** `EDITOR`.
- **Alice** inserts `"Hello"`; **Bob** sends **stale** `baseSeq = 0` insert at `0` — server **transforms** so content converges (`"Hi Hello"` in the scripted scenario).
- **Broadcaster** prints synthetic `[WS]` lines.
- **Presence** and **snapshot / restore** round-trip.

### `npm start` (interactive)

Use `watch <docId>` to print **operation** events. Important commands:

- `create`, `grant`, `get`, `insert`, `delete`, `log`, `presence`, `snapshot`, `history`, `restore`

Type `h` for help.

---

## 7. File reference

| File | Role |
|------|------|
| `CollaborativeDocService.js` | Facade |
| `collaboration/CollaborationEngine.js` | Sequencing, apply, log, truncate |
| `collaboration/OtTransformer.js` | OT-style forward transforms |
| `entities/Document.js`, `entities/Revision.js` | Domain models |
| `enums/PermissionRole.js`, `enums/OperationType.js` | Constants |
| `repository/DocumentRepository.js`, `repository/RevisionRepository.js` | In-memory stores |
| `presence/PresenceService.js` | Cursor / selection |
| `realtime/CollaborationBroadcaster.js` | Pub/sub stand-in |
| `demo.mjs` | Scripted walkthrough |
| `index.js` | REPL |

---

## 8. Interview Q&A / extensions

1. **OT vs CRDT?**  
   Central **sequencer** + OT keeps **clients thinner** when online-first; **CRDTs** help with **offline** and peer-to-peer at the cost of more client complexity ([deep dive framing](https://systemdesignschool.io/problems/google-doc/solution)).

2. **Where does WebSocket fit?**  
   Between client and **real-time gateway**; gateway calls the same **submit** path, then **publishes** to a **message bus** so every gateway instance can push to its sockets.

3. **Undo/redo?**  
   Add **inverse operations** or a **command stack** per session; server may still assign canonical **seq** for collaboration.

4. **Why truncate the log on restore?**  
   Keeps a **consistent** story: content and log must match; production may **fork** a branch or store **new** ops after restore instead of silent truncate — discuss with the interviewer.

---

## 9. Diagram — document lifecycle (state)

```mermaid
stateDiagram-v2
  [*] --> Draft: createDocument
  Draft --> Editing: collaborators submit ops
  Editing --> Editing: submitOperation
  Editing --> Snapshot: recordRevision
  Snapshot --> Editing: continue edits
  Editing --> RestoredPoint: restoreRevision
  RestoredPoint --> Editing: new ops
```

*(Simplified conceptual state; code uses `Document` + `headSeq` + log, not a formal state enum.)*

---

## 10. Diagram — presence vs durable path

```mermaid
flowchart TB
  subgraph durable["Durable path"]
    OP[submitOperation]
    LOG[Operation log]
    DOC[Document content]
    OP --> LOG
    OP --> DOC
  end
  subgraph ephemeral["Ephemeral path"]
    PR[presence_update]
    MEM[in-memory TTL map]
    PR --> MEM
  end
```

---

## 11. Diagram — permission check (read vs write)

```mermaid
flowchart TD
  A[Request] --> R{Role on document?}
  R -->|none| X[403 Forbidden]
  R -->|VIEWER| V{read op?}
  V -->|yes| OK[Allow read / presence read]
  V -->|no| X
  R -->|EDITOR or OWNER| E{write op?}
  E -->|yes| OK2[Allow submit / snapshot / restore]
  E -->|no| OK
```

---

Personal practice — adapt freely.
