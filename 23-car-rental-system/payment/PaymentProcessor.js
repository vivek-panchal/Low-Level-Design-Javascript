/**
 * @typedef {{ success: boolean, reference: string, message?: string }} PaymentResult
 */

export class PaymentProcessor {
  /**
   * @param {number} amount
   * @param {object} meta
   * @returns {PaymentResult}
   */
  pay(_amount, _meta) {
    throw new Error('implement in subclass');
  }

  /**
   * @param {number} amount
   * @param {object} meta
   * @returns {PaymentResult}
   */
  refund(_amount, _meta) {
    throw new Error('implement in subclass');
  }
}
