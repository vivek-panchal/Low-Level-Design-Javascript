import { randomUUID } from 'crypto';
import { Payment } from '../../entities/Payment.js';
import { PaymentStatus } from '../../enums/PaymentStatus.js';

/**
 * @param {string} cardNumber
 * @param {string} cvv
 * @param {{ failureRate?: number }} [opts] — default 0.05 random failure (Java reference); use 0 for deterministic demo
 */
export function createCreditCardPaymentStrategy(cardNumber, cvv, opts = {}) {
  const failureRate = opts.failureRate ?? 0.05;
  return {
    pay(amount) {
      console.log(`Processing credit card payment of $${amount.toFixed(2)}`);
      const paymentSuccess = Math.random() > failureRate;
      return new Payment(
        amount,
        paymentSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILURE,
        `TXN_${randomUUID()}`
      );
    },
  };
}
