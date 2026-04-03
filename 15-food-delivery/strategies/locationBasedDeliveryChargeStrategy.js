import { distanceKm } from '../Location.js';

/**
 * Fee grows with restaurant ↔ customer distance (extends idea of `LocBasedDeliveryChargecalculationStrategy`).
 * @param {{ baseFee?: number, perKm?: number }} [opts]
 */
export function createLocationBasedDeliveryChargeStrategy(opts = {}) {
  const baseFee = opts.baseFee ?? 20;
  const perKm = opts.perKm ?? 8;
  return {
    calculateDeliveryCharge(meta) {
      const km = distanceKm(meta.userLoc, meta.restaurantLoc);
      const fee = baseFee + perKm * km;
      console.log(
        `Delivery charge (location-based): distance ≈ ${km.toFixed(2)} km → $${fee.toFixed(2)} (base ${baseFee} + ${perKm}/km)`
      );
      return Math.round(fee * 100) / 100;
    },
  };
}
