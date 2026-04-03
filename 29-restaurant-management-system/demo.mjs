import { RestaurantService } from './RestaurantService.js';
import { OrderStatus } from './enums/OrderStatus.js';
import { PaymentMethod } from './enums/PaymentMethod.js';

RestaurantService.resetInstance();
const r = RestaurantService.getInstance();
const pasta = r.addMenuItem('Pasta', 'Carbonara', 18);
const salad = r.addMenuItem('Salad', 'Green', 9);
const o = r.placeOrder([
  { menuItemId: pasta.id, qty: 2 },
  { menuItemId: salad.id, qty: 1 }
]);
r.updateOrderStatus(o.id, OrderStatus.PREPARING);
r.processPayment(o.id, PaymentMethod.CREDIT_CARD, { last4: '4242' });
r.makeReservation('Lee', '555', 4, '2026-08-01T19:00:00Z');
r.stockIngredient('Pasta dry', 100);
r.useIngredient([...r.inventory.keys()][0], 2);
r.addStaff('Chef', 'KITCHEN', 'x');
console.log('Sales:', r.salesReport());
console.log('Kitchen:', r.kitchenLog);
