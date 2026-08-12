/**
 * fare_calculator.js
 * Computes the fare for an itinerary: sum of leg base fares, cabin class
 * multiplier, a fixed tax rate, and a per-stop layover surcharge.
 */

const TAX_RATE = 0.08;
const LAYOVER_SURCHARGE = 35; // flat fee per connection, covers airport ops cost
const CABIN_MULTIPLIER = { economy: 1, business: 2.75 };

function legBaseFare(leg, cabinClass) {
  return leg.basePrice * (CABIN_MULTIPLIER[cabinClass] ?? 1);
}

/**
 * Pre-tax subtotal for an itinerary. Exposed separately (not just via
 * estimateFare) because discount_engine needs to apply coupons to this
 * number BEFORE tax is computed on top of it (see design decision #3).
 */
function computeSubtotal(itinerary, cabinClass, passengers) {
  const legsSubtotal = itinerary.reduce((sum, leg) => sum + legBaseFare(leg, cabinClass), 0);
  const stops = itinerary.length - 1;
  const surcharges = stops * LAYOVER_SURCHARGE;
  return {
    subtotal: +((legsSubtotal + surcharges) * passengers).toFixed(2),
    surcharges,
  };
}

function computeTax(subtotal) {
  return +(subtotal * TAX_RATE).toFixed(2);
}

/**
 * Returns a fare breakdown, not just a total, so downstream modules
 * (discount_engine, cancellation) can reason about which portion
 * a discount or refund applies to.
 */
function estimateFare(itinerary, cabinClass, passengers) {
  const { subtotal, surcharges } = computeSubtotal(itinerary, cabinClass, passengers);
  const taxes = computeTax(subtotal);
  const total = +(subtotal + taxes).toFixed(2);

  return { subtotal, taxes, surcharges, total };
}

module.exports = { estimateFare, computeSubtotal, computeTax };
