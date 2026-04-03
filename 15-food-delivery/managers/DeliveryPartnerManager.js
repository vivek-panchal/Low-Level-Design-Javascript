export class DeliveryPartnerManager {
  constructor() {
    /** @type {Map<string, import('../entities/DeliveryPartner.js').DeliveryPartner>} */
    this.partners = new Map();
  }

  /**
   * @param {import('../entities/DeliveryPartner.js').DeliveryPartner} partner
   */
  register(partner) {
    this.partners.set(partner.id, partner);
  }

  getAll() {
    return [...this.partners.values()];
  }
}
