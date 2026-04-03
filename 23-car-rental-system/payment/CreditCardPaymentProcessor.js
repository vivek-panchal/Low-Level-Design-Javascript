import { PaymentProcessor } from './PaymentProcessor.js';

export class CreditCardPaymentProcessor extends PaymentProcessor {
  pay(amount, meta) {
    if (!meta?.last4) return { success: false, reference: '', message: 'last4 required' };
    return { success: true, reference: `cc_${Date.now()}_${meta.last4}` };
  }

  refund(amount, meta) {
    if (!meta?.reference) return { success: false, reference: '', message: 'reference required' };
    return { success: true, reference: `refund_${meta.reference}` };
  }
}
