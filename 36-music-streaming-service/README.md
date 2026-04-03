# Music streaming service (Spotify-like) — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — music streaming](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/music-streaming-service.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/musicstreamingservice).

**MusicLibrary** singleton (artists, albums, songs), **StreamUser**, **playlists**, **MusicPlayer** per user (load/play/pause/seek), **MusicRecommender** returns songs not in **history** (toy recommender).

---

## 1. Diagrams

```mermaid
flowchart LR
  M[MusicStreamingService]
  M --> L[MusicLibrary]
  M --> U[Users]
  M --> PL[Playlists]
  M --> P[MusicPlayer per user]
  M --> R[MusicRecommender]
```

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class MusicStreamingService {
    +playSong()
    +createPlaylist()
    +recommend()
  }
  class MusicLibrary {
    +songs albums artists
  }
  class MusicPlayer {
    +load() play() pause() seek()
  }
  class MusicRecommender
  class StreamUser
  class Playlist
  MusicStreamingService --> MusicLibrary
  MusicStreamingService --> MusicPlayer
  MusicStreamingService --> MusicRecommender
  MusicStreamingService --> StreamUser
  MusicStreamingService --> Playlist
```

---

## 2. Commands

```bash
cd interviews/36-music-streaming-service
npm run demo
npm start
```

---

## 3. File reference

| File | Role |
|------|------|
| `MusicStreamingService.js` | Facade |
| `MusicLibrary.js` | Catalog singleton |
| `MusicPlayer.js`, `MusicRecommender.js` | Playback + rec |
| `entities/*` | Song, Album, Artist, Playlist, StreamUser |

---

## 4. Talk track (~60s)

“I split **catalog** (**MusicLibrary**) from **users** and **playback**. Each user gets a **MusicPlayer** state object. **Play** logs **history** for a dumb **recommender** that surfaces **unheard** tracks—swap for **collaborative filtering** or **embeddings** in HLD. **Auth** is demo **login** only.”

---

Personal practice — adapt freely.
