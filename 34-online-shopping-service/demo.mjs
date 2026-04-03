import { OnlineShoppingService } from './OnlineShoppingService.js';

OnlineShoppingService.resetInstance();
const s = OnlineShoppingService.getInstance();
const u = s.registerUser('A', 'a@x.com', 'p');
const book = s.addProduct('Book', 'Good read', 10, 5, 'media');
s.addToCart(u.id, book.id, 2);
const o = s.checkout(u.id, { last4: '4242' });
console.log('order', o.id, o.total, o.status);
console.log('inventory', s.searchProducts({})[0].quantity);
