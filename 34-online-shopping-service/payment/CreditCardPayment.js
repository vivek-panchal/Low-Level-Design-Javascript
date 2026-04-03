export class CreditCardPayment {
  pay(amount, meta) {
    if (!meta?.last4) return { success: false, message: 'missing last4' };
    return { success: true, ref: `cc_${Date.now()}`, amount };
  }
}
