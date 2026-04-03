import { Location } from './Location.js';
import { Cuisine } from './enums/Cuisine.js';
import { User } from './entities/User.js';
import { Dish } from './entities/Dish.js';
import { Menu } from './entities/Menu.js';
import { Restaurant } from './entities/Restaurant.js';
import { DeliveryPartner } from './entities/DeliveryPartner.js';
import { FoodDeliveryService } from './FoodDeliveryService.js';

/**
 * Builds a tiny Bangalore-themed map: user, one restaurant + menu, two riders.
 * @returns {{ service: import('./FoodDeliveryService.js').FoodDeliveryService, user: import('./entities/User.js').User, restaurant: import('./entities/Restaurant.js').Restaurant, dishes: import('./entities/Dish.js').Dish[] }}
 */
export function seedDemoWorld() {
  FoodDeliveryService.resetInstance();
  const service = FoodDeliveryService.getInstance();

  const user = new User('Vivek', new Location(12.9352, 77.6245));
  service.registerUser(user);

  const restaurant = new Restaurant('Corner House', new Location(12.9716, 77.5946));
  const menu = new Menu();
  const dosa = new Dish('Masala Dosa', Cuisine.SOUTH_INDIAN, 120);
  const noodles = new Dish('Hakka Noodles', Cuisine.CHINESE, 180);
  menu.addDish(dosa);
  menu.addDish(noodles);
  restaurant.setMenu(menu);
  service.registerRestaurant(restaurant);

  const riderNear = new DeliveryPartner('Rider-A', new Location(12.98, 77.6));
  const riderFar = new DeliveryPartner('Rider-B', new Location(12.85, 77.5));
  service.registerDeliveryPartner(riderNear);
  service.registerDeliveryPartner(riderFar);

  return { service, user, restaurant, dishes: [dosa, noodles] };
}
