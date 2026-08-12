/**
 * discount_engine.js
 *
 * DESIGN DECISION (see .engram-demo/memories-exported.md #3):
 * Coupons and mileage redemptions are applied to the SUBTOTAL, before
 * tax is calculated — not subtracted from the final total afterwards.
 * Airlines are legally required to charge tax on the amount actually
 * paid, so discounting post-tax would overcharge the customer on tax.
 * This is why discount_engine calls fare_calculator's pre-tax helpers
 * directly instead of adjusting the output of estimateFare().
 */

const { computeSubtotal, computeTax } = require('./fare_calculator');

const COUPONS = {
  SAVE10: { type: 'percent', value: 0.1 },
  FLAT25: { type: 'flat', value: 25 },
};

function applyDiscount(itinerary, cabinClass, passengers, couponCode) {
  const { subtotal, surcharges } = computeSubtotal(itinerary, cabinClass, passengers);
  const coupon = couponCode ? COUPONS[couponCode] : null;

  let discountedSubtotal = subtotal;
  let discountAmount = 0;

  if (coupon) {
    discountAmount =
      coupon.type === 'percent' ? subtotal * coupon.value : Math.min(coupon.value, subtotal);
    discountedSubtotal = +(subtotal - discountAmount).toFixed(2);
  }

  const taxes = computeTax(discountedSubtotal);
  const total = +(discountedSubtotal + taxes).toFixed(2);

  return {
    subtotal,
    surcharges,
    discountAmount: +discountAmount.toFixed(2),
    discountedSubtotal,
    taxes,
    total,
    couponCode: couponCode || null,
  };
}

module.exports = { applyDiscount, COUPONS };
