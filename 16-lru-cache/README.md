# LRU Cache — Low-Level Design (JavaScript)

Runnable **Node.js** implementation of an **LRU (Least Recently Used) cache**: `Map` for O(1) lookup plus a **douly linked list** for eviction order, matching the shape described in [awesome-low-level-design — Designing a LRU Cache](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/lru-cache.md) and the [C++ reference folder](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/cpp/lrucache).

Further reading:

- [Medium — design an LRU cache](https://medium.com/@abhishek.amjeet/design-an-lru-cache-447f49df7bbf)
- [DEV — cache system LLD (LRU / LFU / FIFO, Go)](https://dev.to/arcadebuilds/golang-lld-design-a-cache-system-lru-lfu-fifo-2k9o) (broader eviction-policy pattern; this repo implements **LRU** only)

---

## 1. Problem statement

1. **`get(key)`** — Return the value if present and mark the entry as most recently used (move to front). If absent, return **-1** (LeetCode 146 / spec convention).
2. **`put(key, value)`** — Insert or update. If at capacity and the key is new, evict the **least recently used** entry (back of the list), then insert at the front.
3. Fixed **capacity** at construction.
4. **Time complexity:** O(1) average for `get` and `put` (hash map + pointer updates).
5. **Thread safety:** Java uses `synchronized`; **Node runs one JS thread** for this script—parallel access would need explicit locking or shared-memory atomics in other runtimes.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Two structures in sync:** `Map<key, Node>` for **O(1) lookup**; doubly linked list for **eviction order** (head = MRU, tail = LRU).
- **get:** Find node → move to **front** → return value; missing → **-1**.
- **put:** Update existing in place + move to front; **new** key at capacity → **remove tail** from list + map, then **add front**.

### Flow — get

```mermaid
flowchart TD
  A[get key] --> B{In map?}
  B -->|no| R[Return -1]
  B -->|yes| C[moveToFront node]
  C --> D[Return value]
```

### Structure

```mermaid
flowchart LR
  M[Map key to Node] --- L[DoublyLinkedList]
  L --> H[HEAD MRU]
  L --> T[TAIL LRU]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `CacheNode` | `key`, `value`, `prev`, `next` |
| `DoublyLinkedList` | `addToFront`, `moveToFront`, `removeLast` (LRU tail) |
| `LRUCache` | `Map<key, CacheNode>` + list; `get`, `put`, `clear`, `display` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class LRUCache {
    +get()
    +put()
  }
  class DllNode {
    +key value
  }
  LRUCache --> DllNode : head tail map
```

---

## 4. How it works

- The **map** gives O(1) access to the node for a key.
- The **list** orders nodes from **head (MRU)** to **tail (LRU)**.
- On **get**, the node is **moved to the front**.
- On **put** of a new key when full, **`removeLast`** drops the LRU node and removes its key from the map.

---

## 5. Commands

```bash
cd interviews/16-lru-cache
npm run demo
npm start
```

---

## 6. File reference

| File | Role |
|------|------|
| `CacheNode.js` | DLL node |
| `DoublyLinkedList.js` | List operations (C++-style API) |
| `LRUCache.js` | Cache facade + `NOT_FOUND` (-1) |
| `demo.mjs` | Scripted walkthrough |
| `index.js` | REPL |
| `package.json` | ESM + scripts |

---

## 7. Extensions (interview)

- **Generic values:** store `unknown` in `CacheNode`; define a separate sentinel for “missing” if values can be `-1`.
- **TTL / other eviction:** policy interface (see the DEV article’s eviction-policy abstraction).
- **Concurrency:** mutex around `get`/`put` in multithreaded environments.

---

Personal practice — adapt freely.
