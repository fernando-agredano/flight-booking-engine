/**
 * cancellation.js
 * Handles cancellations: computes a refund according to how far out
 * the departure date is, and releases held seat inventory.
 *
 * DESIGN DECISION (see .engram-demo/memories-exported.md #4):
 * Refunds are calculated as a percentage of the FARE ACTUALLY PAID
 * (booking.fare.total, which already reflects any coupon), never
 * against the flight's current listed price. Recalculating against
 * current price caused a real bug: a customer who paid a discounted
 * fare got refunded based on a since-risen price, over-refunding them.
 */

const { getBooking, _setBookingStatus } = require('./reservation');
const { releaseSeats } = require('../inventory/seat_manager');

const REFUND_TIERS = [
  { minHoursBeforeDeparture: 72, refundRate: 1.0 },
  { minHoursBeforeDeparture: 24, refundRate: 0.5 },
  { minHoursBeforeDeparture: 0, refundRate: 0 },
];

function hoursUntilDeparture(departureDate, now = new Date()) {
  const diffMs = new Date(departureDate).getTime() - now.getTime();
  return diffMs / (1000 * 60 * 60);
}

function refundRateFor(hoursBefore) {
  const tier = REFUND_TIERS.find((t) => hoursBefore >= t.minHoursBeforeDeparture);
  return tier ? tier.refundRate : 0;
}

function cancelBooking(pnr, now = new Date()) {
  const booking = getBooking(pnr);
  const hoursBefore = hoursUntilDeparture(booking.departureDate, now);
  const refundRate = refundRateFor(hoursBefore);
  const refundAmount = +(booking.fare.total * refundRate).toFixed(2);

  releaseSeats(booking.itinerary, booking.cabinClass, booking.passengers);
  _setBookingStatus(pnr, 'CANCELLED');

  return { pnr, refundRate, refundAmount, paidTotal: booking.fare.total };
}

module.exports = { cancelBooking, hoursUntilDeparture, refundRateFor };
