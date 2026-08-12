/**
 * seat_manager.js
 * Tracks seat availability per flight leg and per cabin class.
 *
 * DESIGN DECISION (see .engram-demo/memories-exported.md #1):
 * Overbooking is allowed up to 10% over capacity in ECONOMY only.
 * BUSINESS never overbooks. This is a deliberate airline-industry rule,
 * not an obvious default, which is why it is recorded in Engram rather
 * than left implicit in code.
 */

const { getFlight, updateFlight } = require('../core/flight_store');

const OVERBOOKING_RATE = { economy: 0.1, business: 0 };

function effectiveCapacity(flight, cabinClass) {
  const base = flight.capacity[cabinClass];
  const overbookRate = OVERBOOKING_RATE[cabinClass] ?? 0;
  return Math.floor(base * (1 + overbookRate));
}

function seatsAvailable(flightId, cabinClass) {
  const flight = getFlight(flightId);
  const booked = flight.booked[cabinClass] || 0;
  return effectiveCapacity(flight, cabinClass) - booked;
}

/**
 * Read-only check used by search to filter out itineraries with no
 * availability on ANY leg (a multi-leg itinerary is only valid if every
 * leg has room).
 */
function previewAvailability(itinerary, cabinClass, passengers) {
  return itinerary.every((leg) => seatsAvailable(leg.id, cabinClass) >= passengers);
}

/**
 * Reserves seats across every leg of the itinerary. All-or-nothing:
 * if any leg lacks availability, no leg is modified.
 */
function reserveSeats(itinerary, cabinClass, passengers) {
  if (!previewAvailability(itinerary, cabinClass, passengers)) {
    throw new Error('Insufficient seat availability for one or more legs');
  }
  itinerary.forEach((leg) => {
    const flight = getFlight(leg.id);
    const bookedForClass = (flight.booked[cabinClass] || 0) + passengers;
    updateFlight(leg.id, { booked: { ...flight.booked, [cabinClass]: bookedForClass } });
  });
}

/**
 * Releases seats across EVERY leg of the itinerary.
 *
 * BUG FIX (see .engram-demo/memories-exported.md #2):
 * The original implementation only released the seat on the first leg
 * of a multi-leg itinerary, silently leaking inventory on the second leg
 * whenever a connecting itinerary was cancelled. Fixed by iterating over
 * all legs instead of itinerary[0].
 */
function releaseSeats(itinerary, cabinClass, passengers) {
  itinerary.forEach((leg) => {
    const flight = getFlight(leg.id);
    const bookedForClass = Math.max(0, (flight.booked[cabinClass] || 0) - passengers);
    updateFlight(leg.id, { booked: { ...flight.booked, [cabinClass]: bookedForClass } });
  });
}

module.exports = { seatsAvailable, previewAvailability, reserveSeats, releaseSeats };
