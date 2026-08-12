/**
 * run_tests.js
 * Zero-dependency test runner. Each test seeds a fresh flight store
 * so tests don't leak state into one another.
 */

const assert = require('assert');
const { seedFlights } = require('../src/core/flight_store');
const { SEED_FLIGHTS } = require('../src/data/seed_flights');
const { search } = require('../src/search/flight_search');
const { previewAvailability, reserveSeats, releaseSeats, seatsAvailable } = require('../src/inventory/seat_manager');
const { estimateFare } = require('../src/pricing/fare_calculator');
const { applyDiscount } = require('../src/pricing/discount_engine');
const { createBooking } = require('../src/booking/reservation');
const { cancelBooking, refundRateFor } = require('../src/booking/cancellation');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    seedFlights(JSON.parse(JSON.stringify(SEED_FLIGHTS))); // fresh copy each test
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ✗ ${name}`);
    console.log(`    ${err.message}`);
    failed++;
  }
}

console.log('Running flight-booking-engine tests\n');

test('search finds both direct and connecting itineraries GDL -> CUN', () => {
  const results = search({ origin: 'GDL', destination: 'CUN', date: '2026-09-01', passengers: 1 });
  const stopCounts = results.map((r) => r.stops).sort();
  assert.deepStrictEqual(stopCounts, [0, 1]);
});

test('connecting itinerary surcharge is reflected in fare', () => {
  const results = search({ origin: 'GDL', destination: 'CUN', date: '2026-09-01', passengers: 1 });
  const connecting = results.find((r) => r.stops === 1);
  assert.ok(connecting.estimatedFare.surcharges > 0, 'expected a layover surcharge on the connecting itinerary');
});

test('economy allows overbooking up to 10%, business does not', () => {
  // FL200 GDL->CUN direct has economy capacity 2 -> effective capacity floor(2*1.1)=2
  assert.strictEqual(seatsAvailable('FL200', 'economy'), 2);
  assert.strictEqual(seatsAvailable('FL200', 'business'), 1);
});

test('reserveSeats is all-or-nothing across every leg of an itinerary', () => {
  const itinerary = [
    require('../src/core/flight_store').getFlight('FL100'),
    require('../src/core/flight_store').getFlight('FL101'),
  ];
  reserveSeats(itinerary, 'economy', 3); // exactly fills FL100's capacity (3)
  assert.strictEqual(seatsAvailable('FL100', 'economy'), 0);
  assert.strictEqual(seatsAvailable('FL101', 'economy'), 0);
});

test('releaseSeats frees inventory on EVERY leg (regression test for the connecting-flight bug)', () => {
  const flightStore = require('../src/core/flight_store');
  const itinerary = [flightStore.getFlight('FL100'), flightStore.getFlight('FL101')];
  reserveSeats(itinerary, 'economy', 2);
  releaseSeats(itinerary, 'economy', 2);
  assert.strictEqual(seatsAvailable('FL100', 'economy'), 3);
  assert.strictEqual(seatsAvailable('FL101', 'economy'), 3);
});

test('discount is applied before tax, not after', () => {
  const flightStore = require('../src/core/flight_store');
  const itinerary = [flightStore.getFlight('FL200')];
  const noCoupon = applyDiscount(itinerary, 'economy', 1, null);
  const withCoupon = applyDiscount(itinerary, 'economy', 1, 'SAVE10');

  // Tax must be computed on the discounted subtotal, so tax should also drop.
  assert.ok(withCoupon.taxes < noCoupon.taxes);
  assert.strictEqual(withCoupon.discountedSubtotal, +(noCoupon.subtotal * 0.9).toFixed(2));
});

test('refund is based on fare actually paid, not current listed price', () => {
  const flightStore = require('../src/core/flight_store');
  const itinerary = [flightStore.getFlight('FL200')];
  const booking = createBooking({
    itinerary,
    cabinClass: 'economy',
    passengers: 1,
    couponCode: 'SAVE10',
    departureDate: '2026-09-01T07:30:00',
  });

  // Simulate the flight's price rising after booking — refund must ignore this.
  flightStore.updateFlight('FL200', { basePrice: 9999 });

  const refund = cancelBooking(booking.pnr, new Date('2026-08-01T00:00:00'));
  assert.strictEqual(refund.paidTotal, booking.fare.total);
  assert.strictEqual(refund.refundAmount, +(booking.fare.total * 1.0).toFixed(2));
});

test('refund rate tiers: >=72h full, >=24h half, <24h none', () => {
  assert.strictEqual(refundRateFor(100), 1.0);
  assert.strictEqual(refundRateFor(48), 0.5);
  assert.strictEqual(refundRateFor(5), 0);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
