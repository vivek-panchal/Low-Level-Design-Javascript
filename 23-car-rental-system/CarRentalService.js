import { Car } from './entities/Car.js';
import { Customer } from './entities/Customer.js';
import { Reservation } from './entities/Reservation.js';
import { CarStatus } from './enums/CarStatus.js';
import { ReservationStatus } from './enums/ReservationStatus.js';
import { CarRepository } from './repository/CarRepository.js';
import { CustomerRepository } from './repository/CustomerRepository.js';
import { ReservationRepository } from './repository/ReservationRepository.js';
import { CreditCardPaymentProcessor } from './payment/CreditCardPaymentProcessor.js';
import { PayPalPaymentProcessor } from './payment/PayPalPaymentProcessor.js';
import { daysInclusive, parseDay, rangesOverlap } from './util/dateRange.js';

export class CarRentalService {
  static #instance;

  static getInstance() {
    if (!CarRentalService.#instance) CarRentalService.#instance = new CarRentalService();
    return CarRentalService.#instance;
  }

  static resetInstance() {
    CarRentalService.#instance = undefined;
    CarRepository.resetInstance();
    CustomerRepository.resetInstance();
    ReservationRepository.resetInstance();
  }

  constructor() {
    this.carRepo = CarRepository.getInstance();
    this.customerRepo = CustomerRepository.getInstance();
    this.resRepo = ReservationRepository.getInstance();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
    this.processors = {
      cc: new CreditCardPaymentProcessor(),
      paypal: new PayPalPaymentProcessor()
    };
  }

  addCar(make, model, year, licensePlate, type, pricePerDay) {
    const car = new Car(this.id('car'), make, model, year, licensePlate, type, pricePerDay);
    this.carRepo.save(car);
    return car;
  }

  registerCustomer(name, email, phone, driversLicense) {
    const c = new Customer(this.id('cust'), name, email, phone, driversLicense);
    this.customerRepo.save(c);
    return c;
  }

  /**
   * @param {{ type?: string, minPrice?: number, maxPrice?: number, start: string, end: string }} q
   */
  searchAvailableCars(q) {
    const start = parseDay(q.start);
    const end = parseDay(q.end);
    return this.carRepo
      .listAll()
      .filter((car) => {
        if (q.type && car.type !== q.type) return false;
        if (q.minPrice != null && car.pricePerDay < q.minPrice) return false;
        if (q.maxPrice != null && car.pricePerDay > q.maxPrice) return false;
        return !this.#hasOverlap(car.id, start, end, null);
      })
      .map((c) => ({ id: c.id, make: c.make, model: c.model, type: c.type, pricePerDay: c.pricePerDay, plate: c.licensePlate }));
  }

  createReservation(customerId, carId, startDate, endDate, processorKey, paymentMeta) {
    const customer = this.#mustCustomer(customerId);
    const car = this.#mustCar(carId);
    const start = parseDay(startDate);
    const end = parseDay(endDate);
    if (this.#hasOverlap(carId, start, end, null)) throw new Error('Car not available for these dates');

    const days = daysInclusive(start, end);
    const total = days * car.pricePerDay;
    const proc = this.processors[processorKey] ?? this.processors.cc;
    const paid = proc.pay(total, paymentMeta);
    if (!paid.success) throw new Error(paid.message || 'Payment failed');

    const res = new Reservation(this.id('res'), customer.id, car.id, start, end, total, paid.reference);
    this.resRepo.save(res);
    this.#refreshCarStatus(car.id);
    return res;
  }

  modifyReservation(reservationId, newStart, newEnd, processorKey, paymentMeta) {
    const res = this.resRepo.getById(reservationId);
    if (!res || res.status !== ReservationStatus.ACTIVE) throw new Error('Reservation not active');
    const start = parseDay(newStart);
    const end = parseDay(newEnd);
    if (this.#hasOverlap(res.carId, start, end, res.id)) throw new Error('Car not available for new dates');

    const car = this.#mustCar(res.carId);
    const proc = this.processors[processorKey] ?? this.processors.cc;
    const newTotal = daysInclusive(start, end) * car.pricePerDay;
    const refund = proc.refund(res.totalPrice, { reference: res.paymentReference });
    if (!refund.success) throw new Error(refund.message || 'Refund of old booking failed');
    const pay = proc.pay(newTotal, paymentMeta);
    if (!pay.success) {
      proc.pay(res.totalPrice, paymentMeta);
      throw new Error(pay.message || 'Payment for modified booking failed');
    }

    res.startDate = start;
    res.endDate = end;
    res.totalPrice = newTotal;
    res.paymentReference = pay.reference;
    return res;
  }

  cancelReservation(reservationId, processorKey) {
    const res = this.resRepo.getById(reservationId);
    if (!res || res.status !== ReservationStatus.ACTIVE) throw new Error('Reservation not active');
    const proc = this.processors[processorKey] ?? this.processors.cc;
    const refund = proc.refund(res.totalPrice, { reference: res.paymentReference });
    if (!refund.success) throw new Error(refund.message || 'Refund failed');
    res.status = ReservationStatus.CANCELLED;
    this.#refreshCarStatus(res.carId);
    return res;
  }

  listCustomerReservations(customerId) {
    this.#mustCustomer(customerId);
    return this.resRepo.listByCustomer(customerId);
  }

  #hasOverlap(carId, start, end, excludeReservationId) {
    for (const r of this.resRepo.listActiveForCar(carId)) {
      if (excludeReservationId && r.id === excludeReservationId) continue;
      if (rangesOverlap(start, end, r.startDate, r.endDate)) return true;
    }
    return false;
  }

  #refreshCarStatus(carId) {
    const car = this.#mustCar(carId);
    const active = this.resRepo.listActiveForCar(carId);
    car.status = active.length > 0 ? CarStatus.RESERVED : CarStatus.AVAILABLE;
  }

  #mustCar(id) {
    const c = this.carRepo.getById(id);
    if (!c) throw new Error('Car not found');
    return c;
  }

  #mustCustomer(id) {
    const c = this.customerRepo.getById(id);
    if (!c) throw new Error('Customer not found');
    return c;
  }
}
