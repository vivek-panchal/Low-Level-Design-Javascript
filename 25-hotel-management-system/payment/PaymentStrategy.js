export class PaymentStrategy {
  pay(amount, meta) {
    throw new Error('implement');
  }
}

export class CashPayment extends PaymentStrategy {
  pay(amount, _meta) {
    return { success: true, reference: `cash_${Date.now()}_${amount}` };
  }
}

export class CreditCardPayment extends PaymentStrategy {
  pay(amount, meta) {
    if (!meta?.last4) return { success: false, message: 'last4 required' };
    return { success: true, reference: `cc_${Date.now()}` };
  }
}

export class OnlinePayment extends PaymentStrategy {
  pay(amount, meta) {
    if (!meta?.provider) return { success: false, message: 'provider required' };
    return { success: true, reference: `online_${Date.now()}` };
  }
}
