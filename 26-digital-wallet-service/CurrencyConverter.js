import { Currency } from './enums/Currency.js';

/** Rates vs USD */
const TO_USD = {
  [Currency.USD]: 1,
  [Currency.EUR]: 1.08,
  [Currency.GBP]: 1.27,
  [Currency.INR]: 0.012
};

export class CurrencyConverter {
  static toUsd(amount, from) {
    const rate = TO_USD[from];
    if (rate == null) throw new Error(`Unknown currency ${from}`);
    return amount * rate;
  }

  static convert(amount, from, to) {
    if (from === to) return amount;
    const usd = CurrencyConverter.toUsd(amount, from);
    const toRate = TO_USD[to];
    if (toRate == null) throw new Error(`Unknown currency ${to}`);
    return usd / toRate;
  }
}
