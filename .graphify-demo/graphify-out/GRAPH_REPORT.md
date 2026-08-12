# Graph Report - .  (2026-08-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 80 nodes · 160 edges · 7 communities
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6

## God Nodes (most connected - your core abstractions)
1. `cancelBooking()` - 9 edges
2. `search()` - 8 edges
3. `createBooking()` - 7 edges
4. `reserveSeats()` - 7 edges
5. `main()` - 6 edges
6. `getFlight()` - 6 edges
7. `previewAvailability()` - 6 edges
8. `releaseSeats()` - 6 edges
9. `applyDiscount()` - 6 edges
10. `estimateFare()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `test()` --calls--> `seedFlights()`  [EXTRACTED]
  tests/run_tests.js → src/core/flight_store.js
- `cancelBooking()` --calls--> `releaseSeats()`  [EXTRACTED]
  src/booking/cancellation.js → src/inventory/seat_manager.js
- `main()` --calls--> `cancelBooking()`  [EXTRACTED]
  src/cli.js → src/booking/cancellation.js
- `createBooking()` --calls--> `reserveSeats()`  [EXTRACTED]
  src/booking/reservation.js → src/inventory/seat_manager.js
- `createBooking()` --calls--> `applyDiscount()`  [EXTRACTED]
  src/booking/reservation.js → src/pricing/discount_engine.js

## Import Cycles
- None detected.

## Communities (7 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.24
Nodes (11): allFlights(), flights, { buildItineraries, stopCount }, { estimateFare }, { previewAvailability }, search(), { allFlights }, buildItineraries() (+3 more)

### Community 1 - "Community 1"
Cohesion: 0.26
Nodes (11): cancelBooking(), { getBooking, _setBookingStatus }, hoursUntilDeparture(), REFUND_TIERS, refundRateFor(), { releaseSeats }, { applyDiscount }, bookings (+3 more)

### Community 2 - "Community 2"
Cohesion: 0.21
Nodes (10): createBooking(), generatePNR(), { cancelBooking }, { createBooking }, line(), main(), { search }, { SEED_FLIGHTS } (+2 more)

### Community 3 - "Community 3"
Cohesion: 0.18
Nodes (11): seedFlights(), { applyDiscount }, assert, { cancelBooking, refundRateFor }, { createBooking }, { estimateFare }, { previewAvailability, reserveSeats, releaseSeats, seatsAvailable }, { search } (+3 more)

### Community 4 - "Community 4"
Cohesion: 0.40
Nodes (9): getFlight(), updateFlight(), effectiveCapacity(), { getFlight, updateFlight }, OVERBOOKING_RATE, previewAvailability(), releaseSeats(), reserveSeats() (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.36
Nodes (8): applyDiscount(), { computeSubtotal, computeTax }, COUPONS, CABIN_MULTIPLIER, computeSubtotal(), computeTax(), estimateFare(), legBaseFare()

### Community 6 - "Community 6"
Cohesion: 0.22
Nodes (8): description, license, main, name, scripts, start, test, version

## Knowledge Gaps
- **36 isolated node(s):** `name`, `version`, `description`, `main`, `start` (+31 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `search()` connect `Community 0` to `Community 2`, `Community 3`, `Community 4`, `Community 5`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `cancelBooking()` connect `Community 1` to `Community 2`, `Community 3`, `Community 4`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Why does `createBooking()` connect `Community 2` to `Community 1`, `Community 3`, `Community 4`, `Community 5`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **What connects `name`, `version`, `description` to the rest of the system?**
  _36 weakly-connected nodes found - possible documentation gaps or missing edges._