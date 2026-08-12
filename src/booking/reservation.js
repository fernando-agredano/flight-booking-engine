/**
 * reservation.js
 * Orchestrates seat reservation, discounted pricing, and PNR generation.
 * This is the convergence point of the whole pipeline: everything that
 * happened in search/inventory/pricing gets committed here.
 */

const { reserveSeats } = require('../inventory/seat_manager');
const { applyDiscount } = require('../pricing/discount_engine');

const bookings = new Map();

function generatePNR() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) pnr += chars[Math.floor(Math.random() * chars.length)];
  return bookings.has(pnr) ? generatePNR() : pnr;
}

/**
 * Creates a booking: reserves seats on every leg, applies any coupon,
 * and stores the paid fare so cancellation can compute refunds against
 * what the customer actually paid (see decision #4 in Engram memories).
 */
function createBooking({ itinerary, cabinClass, passengers, couponCode, departureDate }) {
  reserveSeats(itinerary, cabinClass, passengers);
  const fare = applyDiscount(itinerary, cabinClass, passengers, couponCode);

  const pnr = generatePNR();
  bookings.set(pnr, {
    pnr,
    itinerary,
    cabinClass,
    passengers,
    fare,
    departureDate,
    status: 'CONFIRMED',
  });

  return bookings.get(pnr);
}

function getBooking(pnr) {
  const booking = bookings.get(pnr);
  if (!booking) throw new Error(`Booking not found: ${pnr}`);
  return booking;
}

function _setBookingStatus(pnr, status) {
  const booking = getBooking(pnr);
  bookings.set(pnr, { ...booking, status });
}

module.exports = { createBooking, getBooking, _setBookingStatus };
