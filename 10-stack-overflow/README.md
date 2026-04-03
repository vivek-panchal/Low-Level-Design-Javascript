# Stack Overflow — Low-Level Design (JavaScript)

Runnable **Node.js** Q&A model aligned with [awesome-low-level-design — Designing Stack Overflow](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/stack-overflow.md) and the [TypeScript StackOverflow](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/StackOverflow) module (`User`, `Question`, `Answer`, `Comment`, `Tag`, `Vote`, singleton `StackOverflow`).

Community write-ups: [Medium — StackOverflow LLD](https://medium.com/@mohitmandlecha7256/stackoverflow-lld-in-java-19f67c506a37), [LeetCode discussion](https://leetcode.com/discuss/post/7245381/stack-overflow-lld-by-anonymous_user-7hpx/).

---

## 1. Problem statement

1. Users post **questions**, **answers**, and **comments** on questions and answers.
2. Users **vote** (up/down) on questions and answers.
3. Questions have **tags**.
4. **Search** questions by keyword (title, content, or **exact tag name** match like the TS reference).
5. **Reputation** changes from votes and accepted answers (`ReputationType` deltas).
6. **Concurrency** — production would use transactions/locks; this CLI is single-threaded.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Singleton facade `StackOverflow`:** Users, questions, answers, comments, votes, tags; single entry for post/search/vote flows.
- **Reputation:** Centralized rules (`ReputationType`) applied when votes or accepted answers change — keeps scoring logic in one place.
- **Search:** Keyword + tag match over in-memory indexes (production: inverted index / ES).

### Flow — ask and answer

```mermaid
sequenceDiagram
  participant U as User
  participant S as StackOverflow
  participant Q as Question
  participant A as Answer
  U->>S: postQuestion
  S->>Q: create + tags
  U->>S: postAnswer
  S->>A: link to Q
  U->>S: voteUp(A)
  S->>U: bump reputation
```

### Entity relationships

```mermaid
flowchart TB
  SO[StackOverflow] --> U[Users]
  SO --> Q[Questions]
  Q --> A[Answers]
  Q --> C[Comments]
  Q --> T[Tags]
  A --> V[Votes / reputation]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| **`VoteType`** | `UPVOTE = 1`, `DOWNVOTE = -1` |
| **`ReputationType`** | Point deltas for question/answer up/down and **accepted answer** |
| **`User`** | `reputation`, `updateReputation` (floored at 0) |
| **`Tag`** | `id`, `name` |
| **`Vote`** | `voter`, type; `getVoteType()` feeds **score** sum |
| **`Comment`** | `author`, `content` |
| **`Question`** | answers, comments, tags, votes, `acceptAnswer`; **author** gains rep on question votes |
| **`Answer`** | `markAsAccepted` (+15 to author), votes update answer author |
| **`StackOverflow`** | Singleton: users, questions, answers; **tags deduped by normalized name** (see below) |

**Patterns:** votable / commentable behaviour on `Question` and `Answer`; **facade** via `StackOverflow`.

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class StackOverflowService {
    +postQuestion()
    +postAnswer()
    +vote()
  }
  class Question
  class Answer
  class User {
    +reputation
  }
  class Tag
  StackOverflowService --> Question
  StackOverflowService --> Answer
  StackOverflowService --> User
  Question --> Tag
```

---

## 4. Fixes vs raw TypeScript reference

1. **`addComment`** — the TS snippet builds **two** `Comment` instances; this port passes **one** into `addComment`.
2. **Tag map** — reference mixed `tags.get(qTag)` (name) with `tags.set(tag.getId(), tag)` (id). Here: **`_tagsByName`** keyed by **lowercase tag name** for stable deduplication.

---

## 5. Commands

```bash
cd interviews/10-stack-overflow
node index.js
npm run demo
```

**`ask`** format: `ask <userId> <title> | <content> | <tag1,tag2,...>` (use `|` separators).

---

## 6. File reference

| File | Role |
|------|------|
| `VoteType.js` / `ReputationType.js` | Enums |
| `User.js`, `Tag.js`, `Vote.js`, `Comment.js` | Entities |
| `Question.js`, `Answer.js` | Aggregates + voting |
| `StackOverflow.js` | Singleton API |
| `index.js` | REPL |
| `demo.mjs` | Parity with `StackOverflowDemo.ts` |
| `id.js` | `crypto.randomUUID()` |

---

## 7. References

- [Problem — stack-overflow.md](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/stack-overflow.md)
- [TypeScript — StackOverflow](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/StackOverflow)
- [Medium — StackOverflow LLD (Java)](https://medium.com/@mohitmandlecha7256/stackoverflow-lld-in-java-19f67c506a37)
- [LeetCode — Stack Overflow LLD](https://leetcode.com/discuss/post/7245381/stack-overflow-lld-by-anonymous_user-7hpx/)

---

Personal practice — adapt freely.
