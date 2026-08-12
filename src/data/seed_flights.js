/**
 * seed_flights.js
 * Static demo data: a small route network with direct and connecting
 * options between GDL (Guadalajara), MEX (Mexico City) and CUN (Cancun).
 */

const SEED_FLIGHTS = [
  {
    id: 'FL100',
    origin: 'GDL',
    destination: 'MEX',
    date: '2026-09-01',
    departTime: '08:00',
    arriveTime: '09:15',
    basePrice: 1200,
    capacity: { economy: 3, business: 1 },
    booked: { economy: 0, business: 0 },
  },
  {
    id: 'FL101',
    origin: 'MEX',
    destination: 'CUN',
    date: '2026-09-01',
    departTime: '11:00',
    arriveTime: '13:10',
    basePrice: 1800,
    capacity: { economy: 3, business: 1 },
    booked: { economy: 0, business: 0 },
  },
  {
    id: 'FL200',
    origin: 'GDL',
    destination: 'CUN',
    date: '2026-09-01',
    departTime: '07:30',
    arriveTime: '11:45',
    basePrice: 3100,
    capacity: { economy: 2, business: 1 },
    booked: { economy: 0, business: 0 },
  },
];

module.exports = { SEED_FLIGHTS };
