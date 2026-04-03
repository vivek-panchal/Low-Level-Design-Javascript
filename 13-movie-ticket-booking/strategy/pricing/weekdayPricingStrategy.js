export const weekdayPricingStrategy = {
  calculatePrice(seats) {
    return seats.reduce((sum, seat) => sum + seat.type.price, 0);
  },
};
