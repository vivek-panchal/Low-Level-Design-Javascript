import { seedDemoWorld } from './seed.js';

const { service, user, dishes } = seedDemoWorld();
const [dosa, noodles] = dishes;

console.log('--- Placing order: 2x Dosa, 1x Noodles ---\n');

const order = service.placeOrder(user.id, 'Corner House', [
  { dishId: dosa.id, quantity: 2 },
  { dishId: noodles.id, quantity: 1 },
]);

console.log('\n--- Order summary ---');
console.log(`Order id: ${order.id}`);
console.log(`Status: ${order.status}`);
console.log(`Assigned partner: ${order.deliveryPartner?.name}`);
console.log(
  `Food $${order.foodTotal.toFixed(2)} + delivery $${order.deliveryCharge.toFixed(2)} = $${(order.foodTotal + order.deliveryCharge).toFixed(2)}`
);
