# Food Delivery (Swiggy / Zomato / DoorDash-style) — Low-Level Design (JavaScript)

Runnable **Node.js** model for browse → order → kitchen prep → **match delivery partner** → **location-based fee** → drop-off, inspired by:

- [Medium — LLD food delivery app](https://medium.com/@prashant558908/low-level-design-food-delivery-app-like-zomato-swiggy-door-dash-e53116532e11)
- [GitHub — Swiggy-Zomato LLD (C++ reference)](https://github.com/keertipurswani/Swiggy-Zomato-Low-Level-Design)
- [LeetCode discussion — food delivery LLD](https://leetcode.com/discuss/post/874074/food-delivery-app-low-level-design-inter-pdje/)

This folder is a **teaching sketch**, not production code (same spirit as the C++ bootcamp repo).

---

## 1. Problem statement

1. **Users** order food from **restaurants** with a **menu** (`Dish` + price).
2. **Orders** aggregate line items; **notifications** fire as the order progresses.
3. **Restaurant** prepares food (simulated logs).
4. **Delivery** uses `DeliveryMetaData` (user + restaurant locations) so strategies stay decoupled.
5. **Strategies:**  
   - **Delivery charge** — distance-based fee (extends the idea of `LocBasedDeliveryChargecalculationStrategy` in the reference).  
   - **Partner matching** — nearest available rider to the restaurant (reference mentions quadtrees; this code uses a linear scan + sort).

Out of scope: payments, real-time GPS, surge pricing, batched assignments, DB persistence.

---

## 2. Detailed approach, solution flow & diagrams

### Core approach

- **Order orchestration:** Validate menu lines → **notify** → restaurant **prepare** → build `DeliveryMetaData` → **match rider** (nearest to restaurant) → **delivery charge** from distance → **performDelivery** milestones.
- **Strategies:** Pluggable **charge** and **partner matching** (linear scan + sort in this demo; production: geo index).
- **Notifications:** `NotificationManager` centralizes order-scoped logs (SMS/push abstracted to console).

### Flow — placeOrder

```mermaid
flowchart TD
  A[placeOrder] --> B[Build Order + food total]
  B --> C[Restaurant.prepareFood]
  C --> D[Match delivery partner]
  D --> E[Calculate delivery charge]
  E --> F[Partner.performDelivery]
  F --> G[DELIVERED]
```

### Structure

```mermaid
flowchart LR
  F[FoodDeliveryService] --> R[Restaurants + Users]
  F --> DP[DeliveryPartnerManager]
  F --> Ch[Charge strategy]
  F --> M[Match strategy]
  F --> N[NotificationManager]
```

---

## 3. Solution shape

| Piece | Responsibility |
|-------|----------------|
| `Location`, `distanceKm` | Coordinates + haversine distance |
| `User`, `Restaurant`, `Dish`, `Menu`, `Order` | Domain model |
| `DeliveryPartner` | Rider with location + `available` flag |
| `DeliveryMetaData` | `orderId`, `userLoc`, `restaurantLoc` for strategies |
| `NotificationManager` | `notify(orderId, message)` (SMS/push abstracted to console) |
| `DeliveryPartnerManager` | Registry of partners |
| `createLocationBasedDeliveryChargeStrategy` | `calculateDeliveryCharge(meta)` |
| `createLocationBasedDeliveryPartnerMatchingStrategy` | `matchDeliveryPartners(meta)` |
| `FoodDeliveryService` | Singleton facade: register entities, `placeOrder` |

---

## UML class diagram (Mermaid)

```mermaid
classDiagram
  class FoodDeliveryService {
    +placeOrder()
    +assignRider()
  }
  class Order
  class Restaurant
  class Rider
  class Customer
  FoodDeliveryService --> Order
  FoodDeliveryService --> Restaurant
  FoodDeliveryService --> Rider
  FoodDeliveryService --> Customer
```

---

## 4. How `placeOrder` works

1. Validate user, restaurant, menu lines → build `Order` and food subtotal.  
2. Notify “order placed”.  
3. `restaurant.prepareFood` → prep notifications.  
4. Build `DeliveryMetaData`, **match** nearest available partner to `restaurantLoc`.  
5. Compute **delivery charge** from distance between user and restaurant.  
6. `performDelivery` → rider milestone logs.  
7. Mark `DELIVERED`, print totals.

---

## 5. Commands

```bash
cd interviews/15-food-delivery
npm run demo
npm start
```

REPL: `seed`, `menu`, `partners`, `order`, `h`, `q`.

---

## 6. File reference

| File | Role |
|------|------|
| `Location.js` | Coordinates + distance |
| `enums/OrderStatus.js`, `Cuisine.js` | Constants |
| `entities/*` | User, Dish, Menu, Restaurant, Order, DeliveryPartner |
| `DeliveryMetaData.js` | Strategy input DTO |
| `managers/NotificationManager.js`, `DeliveryPartnerManager.js` | Cross-cutting + rider registry |
| `strategies/locationBasedDeliveryChargeStrategy.js` | Pricing strategy |
| `strategies/locationBasedDeliveryPartnerMatchingStrategy.js` | Matching strategy |
| `FoodDeliveryService.js` | Orchestration |
| `seed.js` | Demo world |
| `demo.mjs` | Scripted order |
| `index.js` | REPL |

---

## 7. Interview extensions

- **Surge / time-of-day:** wrap or replace `calculateDeliveryCharge`.  
- **Batching / pooling:** assignment strategy returns multiple stops.  
- **Persistence:** `Order` + `OrderRepository`; outbox for notifications.

---

Personal practice — adapt freely.
