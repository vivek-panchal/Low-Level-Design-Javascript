import { distanceKm } from '../Location.js';

/**
 * Picks the nearest **available** partner to the restaurant (quad-tree mentioned in reference; linear scan here).
 */
export function createLocationBasedDeliveryPartnerMatchingStrategy(deliveryPartnerManager) {
  return {
    /**
     * @param {import('../DeliveryMetaData.js').DeliveryMetaData} meta
     * @returns {import('../entities/DeliveryPartner.js').DeliveryPartner[]}
     */
    matchDeliveryPartners(meta) {
      const candidates = deliveryPartnerManager
        .getAll()
        .filter((p) => p.available)
        .map((p) => ({
          partner: p,
          d: distanceKm(p.location, meta.restaurantLoc),
        }))
        .sort((a, b) => a.d - b.d);
      return candidates.map((c) => c.partner);
    },
  };
}
