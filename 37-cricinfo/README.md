# Cricinfo-style cricket information — Low-Level Design (JavaScript)

Runnable **Node.js** model aligned with [awesome-low-level-design — Cricinfo](https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/cricinfo.md) and the [Java reference](https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java/src/cricinfo).

**Teams**, **players**, **matches** (**SCHEDULED / LIVE / COMPLETED**), **scorecard** with **innings** → **overs** (max 6 **balls**) → **Ball** (runs, wicket, commentary). **addBall** auto-opens new **Over** after 6 balls.

---

## 1. Diagrams

```mermaid
flowchart TB
  C[CricinfoSystem]
  C --> M[Matches]
  C --> SC[Scorecards]
  SC --> INN[Innings]
  INN --> OV[Overs]
  OV --> B[Balls]
```

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  direction TB
  class CricinfoSystem {
    +scheduleMatch()
    +startMatch()
    +addBall()
    +getScorecard()
  }
  class Match {
    +status teams
  }
  class Scorecard {
    +innings
  }
  class Innings {
    +overs runs wickets
  }
  class Over {
    +balls
  }
  class Ball {
    +runs isWicket
  }
  class Team
  class Player
  CricinfoSystem --> Match
  CricinfoSystem --> Scorecard
  Scorecard --> Innings
  Innings --> Over
  Over --> Ball
  CricinfoSystem --> Team
  Team --> Player
```

---

## 2. Commands

```bash
cd interviews/37-cricinfo
npm run demo
npm start
```

---

## 3. File reference

| File | Role |
|------|------|
| `CricinfoSystem.js` | Facade: teams, players, match, scorecard, balls |
| `entities/*` | Team, Player, Match, Scorecard, Innings, Over, Ball |
| `enums/MatchStatus.js` | Status |

---

## 4. Talk track (~60s)

“I treat **match metadata** and **scorecard** as one **aggregate** keyed by `matchId`. **Live** updates append **balls** to the current **over**; at six legal deliveries I start a new **over** object. **Search** filters titles and venues. Real **Cricinfo** would **fan-out** updates over **WebSockets** and store **ball-by-ball** in an **append-only** log.”

---

Personal practice — adapt freely.
