/**
 * server/app.js
 * Thin HTTP layer around the REAL engine in src/. No business logic lives
 * here — search, pricing, booking and cancellation rules are exactly the
 * same code used by `npm test` and `npm start`. This is what makes the
 * React dashboard "real": it's talking to the actual backend, not a
 * browser-side reimplementation of the rules.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const { seedFlights } = require('../src/core/flight_store');
const { SEED_FLIGHTS } = require('../src/data/seed_flights');
const { search } = require('../src/search/flight_search');
const { createBooking, getBooking } = require('../src/booking/reservation');
const { cancelBooking } = require('../src/booking/cancellation');

const app = express();
app.use(cors());
app.use(express.json());

// Seed the in-memory flight store once when the server starts.
// Seat inventory persists across requests for the life of the server,
// exactly like the CLI demo — book a seat here and it's actually gone
// from subsequent searches, in real time.
seedFlights(SEED_FLIGHTS);

app.get('/api/search', (req, res) => {
  try {
    const { origin, destination, date, cabinClass = 'economy', passengers = '1' } = req.query;
    if (!origin || !destination || !date) {
      return res.status(400).json({ error: 'origin, destination and date are required' });
    }
    const results = search({
      origin,
      destination,
      date,
      cabinClass,
      passengers: parseInt(passengers, 10),
    });
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings', (req, res) => {
  try {
    const { itinerary, cabinClass, passengers, couponCode, departureDate } = req.body;
    const booking = createBooking({ itinerary, cabinClass, passengers, couponCode, departureDate });
    res.json({ booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/bookings/:pnr', (req, res) => {
  try {
    const booking = getBooking(req.params.pnr);
    res.json({ booking });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.post('/api/bookings/:pnr/cancel', (req, res) => {
  try {
    const now = req.body.now ? new Date(req.body.now) : new Date();
    const refund = cancelBooking(req.params.pnr, now);
    res.json({ refund });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Engram memories - served from the real exported JSON so the dashboard
// shows exactly what `engram export` produced, not a hand-typed copy.
app.get('/api/memories', (req, res) => {
  try {
    const memoriesPath = path.join(__dirname, '../.engram-demo/memories-export.json');
    const data = require(memoriesPath);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Could not load memories export: ' + err.message });
  }
});

// Static god-node / community summary from the real Graphify run.
app.get('/api/graph/summary', (req, res) => {
  res.json({
    nodes: 80,
    edges: 160,
    communities: 7,
    godNodes: [
      { name: 'cancelBooking()', edges: 9 },
      { name: 'search()', edges: 8 },
      { name: 'createBooking()', edges: 7 },
      { name: 'reserveSeats()', edges: 7 },
      { name: 'main()', edges: 6 },
      { name: 'getFlight()', edges: 6 },
      { name: 'previewAvailability()', edges: 6 },
      { name: 'releaseSeats()', edges: 6 },
    ],
  });
});

// Serve the actual Graphify-generated interactive graph.html as a static
// file, so the React app can embed it directly (same file the CLI produced).
app.use('/graph', express.static(path.join(__dirname, '../.graphify-demo/graphify-out')));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Flight booking API listening on http://localhost:${PORT}`);
});
