import { CarRentalService } from './CarRentalService.js';
import { CarType } from './enums/CarType.js';

CarRentalService.resetInstance();
const rs = CarRentalService.getInstance();

const c1 = rs.addCar('Toyota', 'Camry', 2023, 'ABC-1001', CarType.SEDAN, 45);
rs.addCar('Honda', 'CR-V', 2022, 'XYZ-2002', CarType.SUV, 65);

const cust = rs.registerCustomer('Jane Doe', 'jane@mail.com', '555-0100', 'DL-998877');

const avail = rs.searchAvailableCars({ start: '2026-05-01', end: '2026-05-05', maxPrice: 50 });
console.log('Available sedans under $50/day:', avail);

const res = rs.createReservation(cust.id, c1.id, '2026-05-01', '2026-05-05', 'cc', { last4: '4242' });
console.log('Reservation:', res);

console.log(
  'Overlap attempt:',
  (() => {
    try {
      rs.createReservation(cust.id, c1.id, '2026-05-03', '2026-05-06', 'cc', { last4: '4242' });
      return 'unexpected ok';
    } catch (e) {
      return e.message;
    }
  })()
);

rs.modifyReservation(res.id, '2026-05-01', '2026-05-06', 'paypal', { paypalEmail: 'jane@mail.com' });
console.log('After modify:', rs.listCustomerReservations(cust.id));

rs.cancelReservation(res.id, 'cc');
console.log('After cancel, car status:', rs.searchAvailableCars({ start: '2026-05-01', end: '2026-05-05' }));
