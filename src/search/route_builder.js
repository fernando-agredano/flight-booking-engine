/**
 * route_builder.js
 * Builds itineraries between an origin and destination, including
 * one-stop connections. An itinerary is an ordered array of flight legs.
 *
 * This module is the entry point of the search chain: everything downstream
 * (seat availability, pricing, booking, cancellation) operates on the
 * itineraries produced here, not on individual flights in isolation.
 */

const { allFlights } = require('../core/flight_store');

const MAX_STOPS = 1; // keep the demo graph small: direct + 1 connection

function findDirectFlights(origin, destination, date) {
  return allFlights().filter(
    (f) => f.origin === origin && f.destination === destination && f.date === date
  );
}

function findConnectingItineraries(origin, destination, date) {
  const legsFromOrigin = allFlights().filter((f) => f.origin === origin && f.date === date);
  const itineraries = [];

  for (const firstLeg of legsFromOrigin) {
    const secondLegs = allFlights().filter(
      (f) =>
        f.origin === firstLeg.destination &&
        f.destination === destination &&
        f.date === date &&
        f.departTime > firstLeg.arriveTime
    );
    for (const secondLeg of secondLegs) {
      itineraries.push([firstLeg, secondLeg]);
    }
  }
  return itineraries;
}

/**
 * Returns a list of itineraries. Each itinerary is an array of 1 or 2
 * flight legs (direct or single-connection), sorted with direct flights first.
 */
function buildItineraries({ origin, destination, date }) {
  const direct = findDirectFlights(origin, destination, date).map((f) => [f]);
  const connecting =
    MAX_STOPS >= 1 ? findConnectingItineraries(origin, destination, date) : [];

  return [...direct, ...connecting];
}

function stopCount(itinerary) {
  return itinerary.length - 1;
}

module.exports = { buildItineraries, stopCount };
