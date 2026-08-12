#!/usr/bin/env node
/**
 * cli.js
 * Runs the full pipeline end to end so the whole dependency chain
 * (search -> inventory -> pricing -> booking -> cancellation) executes
 * at least once, which is also what Graphify's static graph describes.
 */

const { seedFlights } = require('./core/flight_store');
const { SEED_FLIGHTS } = require('./data/seed_flights');
const { search } = require('./search/flight_search');
const { createBooking } = require('./booking/reservation');
const { cancelBooking } = require('./booking/cancellation');

function line() {
  console.log('-'.repeat(60));
}

function main() {
  seedFlights(SEED_FLIGHTS);

  console.log('Flight Booking Engine — demo run\n');

  line();
  console.log('1) Search GDL -> CUN on 2026-09-01 (economy, 2 passengers)');
  const results = search({
    origin: 'GDL',
    destination: 'CUN',
    date: '2026-09-01',
    cabinClass: 'economy',
    passengers: 2,
  });
  results.forEach((r, i) => {
    const route = r.itinerary.map((leg) => `${leg.origin}->${leg.destination}`).join(', ');
    console.log(`  [${i}] ${route} | stops=${r.stops} | est. total=$${r.estimatedFare.total}`);
  });

  line();
  console.log('2) Book the cheapest itinerary with coupon SAVE10');
  const chosen = results[0].itinerary;
  const booking = createBooking({
    itinerary: chosen,
    cabinClass: 'economy',
    passengers: 2,
    couponCode: 'SAVE10',
    departureDate: '2026-09-01T07:30:00',
  });
  console.log(`  PNR: ${booking.pnr}`);
  console.log(`  Fare breakdown:`, booking.fare);

  line();
  console.log('3) Cancel the booking (simulating "today" as far before departure)');
  const refund = cancelBooking(booking.pnr, new Date('2026-08-01T00:00:00'));
  console.log(`  Refund:`, refund);

  line();
  console.log('Done.');
}

main();
