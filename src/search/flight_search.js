/**
 * flight_search.js
 * Public search facade. Wraps route_builder and applies user-facing
 * filters (cabin class availability preview, sort by price/duration).
 */

const { buildItineraries, stopCount } = require('./route_builder');
const { previewAvailability } = require('../inventory/seat_manager');
const { estimateFare } = require('../pricing/fare_calculator');

function search({ origin, destination, date, cabinClass = 'economy', passengers = 1 }) {
  const itineraries = buildItineraries({ origin, destination, date });

  return itineraries
    .filter((itinerary) => previewAvailability(itinerary, cabinClass, passengers))
    .map((itinerary) => ({
      itinerary,
      stops: stopCount(itinerary),
      estimatedFare: estimateFare(itinerary, cabinClass, passengers),
    }))
    .sort((a, b) => a.estimatedFare.total - b.estimatedFare.total);
}

module.exports = { search };
