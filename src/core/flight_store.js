/**
 * flight_store.js
 * In-memory data store for flights. Acts as the single source of truth
 * consulted by search, inventory, pricing and booking modules.
 */

const flights = new Map();

function seedFlights(flightList) {
  flightList.forEach((f) => flights.set(f.id, { ...f }));
}

function getFlight(id) {
  const flight = flights.get(id);
  if (!flight) throw new Error(`Flight not found: ${id}`);
  return flight;
}

function allFlights() {
  return Array.from(flights.values());
}

function updateFlight(id, patch) {
  const flight = getFlight(id);
  flights.set(id, { ...flight, ...patch });
  return flights.get(id);
}

module.exports = { seedFlights, getFlight, allFlights, updateFlight };
