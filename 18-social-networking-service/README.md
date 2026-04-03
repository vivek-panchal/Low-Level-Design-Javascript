# Social Networking Service (Facebook / Instagram style) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with:

- [awesome-low-level-design — problem statement](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/social-networking-service.md)
- [awesome-low-level-design — Java reference solution](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/socialnetworkingservice)
- [Medium — Designing Facebook LLD using OOD](https://medium.com/@kumar.atul.2122/designing-facebook-low-level-design-using-ood-b7c3c976b86e)

This folder is **in-memory** for interview clarity (no DB/cache/message broker), but class boundaries are made so persistence can be swapped in.

---

## 1. Problem statement

Design a social media core with:

1. **Users & profiles** — register/login/update profile.
2. **Friend graph** — request/accept/decline friendships.
3. **Posts** — text/media with privacy (`PUBLIC`, `FRIENDS`, `PRIVATE`).
4. **Engagement** — likes and comments (including nested replies support in model).
5. **News feed** — show own + friends' visible posts in reverse chronological order.
6. **Notifications** — friend requests, accepted requests, likes, comments, new friend posts.

Non-goals here: timeline ranking ML, media pipeline, distributed consistency, moderation tooling.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Facade first:** `SocialMediaService` is the unified API for CLI/demo (similar to "system service" classes in other exercises).
- **Repository pattern:** in-memory repositories isolate data access (`UserRepository`, `PostRepository`, etc.).
- **Observer pattern:** post creation triggers observer(s) that notify friends.
- **Strategy pattern:** feed generation delegated to `ChronologicalNewsFeedStrategy`, easy to replace with scored/ranked strategy later.
- **Explicit privacy checks:** reused for feed visibility and engagement permissions.

### End-to-end flow — create post + friend notifications

```mermaid
sequenceDiagram
  participant U as User
  participant F as SocialMediaService
  participant P as PostRepository
  participant S as PostSubject
  participant O as FriendPostNotificationObserver
  participant N as NotificationService
  U->>F: createPost(userId, content, privacy)
  F->>P: save(Post)
  F->>S: notify POST_CREATED
  S->>O: update(event, payload)
  O->>N: send() to each friend
  N-->>U: friends get notifications
```

### End-to-end flow — friend request lifecycle

```mermaid
flowchart TD
  A[sendFriendRequest from->to] --> B{Already friends or pending?}
  B -->|yes| X[Reject/return existing]
  B -->|no| C[Create PENDING request]
  C --> D[Notify receiver]
  D --> E[respondFriendRequest]
  E --> F{accept?}
  F -->|yes| G[Mark ACCEPTED + add to both friend sets]
  F -->|no| H[Mark REJECTED]
  G --> I[Notify requester]
```

### Structure diagram

```mermaid
flowchart TB
  SM[SocialMediaService Singleton Facade]
  SM --> UR[UserRepository]
  SM --> PR[PostRepository]
  SM --> FR[FriendRequestRepository]
  SM --> NS[NotificationService]
  NS --> NR[NotificationRepository]
  SM --> FS[ChronologicalNewsFeedStrategy]
  SM --> PS[PostSubject]
  PS --> FO[FriendPostNotificationObserver]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `SocialMediaService` | Singleton facade for all use-cases |
| `User`, `Post`, `Comment`, `FriendRequest`, `Notification` | Domain models |
| `UserRepository`, `PostRepository`, `FriendRequestRepository`, `NotificationRepository` | Data access abstraction |
| `PostSubject`, `FriendPostNotificationObserver` | Observer pipeline for post events |
| `ChronologicalNewsFeedStrategy` | Feed generation + visibility filtering |
| `NotificationService` | Builds and stores notifications |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class SocialMediaService {
    +createPost()
    +addFriend()
    +getFeed()
  }
  class User
  class Post
  class FriendGraph
  class FeedStrategy
  SocialMediaService --> User
  SocialMediaService --> Post
  SocialMediaService --> FriendGraph
  SocialMediaService --> FeedStrategy
```

---

## 4. How the JavaScript works

1. `registerUser` validates uniqueness by email and creates `User`.
2. `sendFriendRequest` creates `PENDING` request and notifies receiver.
3. `respondFriendRequest` moves status (`ACCEPTED`/`REJECTED`); on accept, both users are linked.
4. `createPost` validates privacy + content, stores post, and triggers observer notification fan-out.
5. `likePost` and `commentOnPost` enforce visibility before interaction.
6. `getNewsFeed` collects self + friends posts and strategy-sorts by latest first.
7. `getNotifications` returns latest-first notification stream.

---

## 5. Commands

```bash
cd interviews/18-social-networking-service
npm run demo
npm start
```

---

## 6. What you will see

### `npm run demo`

- Registers `Alice`, `Bob`, `Carol`
- Alice ↔ Bob become friends
- Creates posts with mixed privacy
- Likes/comments across visible posts
- Prints feeds and notifications for each user

### `npm start` (interactive)

Important commands:

- `seed`
- `users`
- `register <name> <email> <password>`
- `request <fromUserId> <toUserId>`
- `respond <requestId> <accept|reject>`
- `post <userId> <PUBLIC|FRIENDS|PRIVATE> <content>`
- `feed <userId> [limit]`
- `notif <userId>`

Type `h` inside REPL for complete help.

---

## 7. File reference

| File | Role |
|------|------|
| `SocialMediaService.js` | Main facade and orchestration |
| `NotificationService.js` | Notification creation and retrieval |
| `entities/*` | Core domain objects |
| `enums/*` | Privacy, request status, notification types |
| `repository/*` | In-memory repository implementations |
| `strategy/ChronologicalNewsFeedStrategy.js` | Feed strategy |
| `observer/*` | Post event observers |
| `demo.mjs` | Scripted walkthrough |
| `index.js` | REPL runner |
| `package.json` | ESM + scripts |

---

## 8. Interview Q&A / extensions

1. **How to scale feed reads?**  
   Pre-compute fan-out-on-write for heavy readers, or fan-out-on-read with cache for heavy writers.

2. **How to enforce consistency for likes/comments in production?**  
   DB transactions + unique constraints (`(postId, userId)` like uniqueness), idempotency keys.

3. **How to support ranking?**  
   Add `ScoredNewsFeedStrategy` using recency, affinity, engagement.

4. **How to support real-time notifications?**  
   Replace in-memory repo writes with event bus + websocket gateway.

---

Personal practice — adapt freely.

