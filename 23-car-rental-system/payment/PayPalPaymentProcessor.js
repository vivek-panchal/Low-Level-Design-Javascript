import { PaymentProcessor } from './PaymentProcessor.js';

export class PayPalPaymentProcessor extends PaymentProcessor {
  pay(amount, meta) {
    if (!meta?.paypalEmail) return { success: false, reference: '', message: 'paypalEmail required' };
    return { success: true, reference: `pp_${Date.now()}` };
  }

  refund(amount, meta) {
    if (!meta?.reference) return { success: false, reference: '', message: 'reference required' };
    return { success: true, reference: `pp_refund_${meta.reference}` };
  }
}
