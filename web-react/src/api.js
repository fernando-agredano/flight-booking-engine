const BASE = '/api';

async function handle(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function searchFlights({ origin, destination, date, cabinClass, passengers }) {
  const params = new URLSearchParams({ origin, destination, date, cabinClass, passengers });
  const res = await fetch(`${BASE}/search?${params.toString()}`);
  return handle(res);
}

export async function createBooking(payload) {
  const res = await fetch(`${BASE}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function cancelBooking(pnr, now) {
  const res = await fetch(`${BASE}/bookings/${pnr}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ now }),
  });
  return handle(res);
}

export async function fetchMemories() {
  const res = await fetch(`${BASE}/memories`);
  return handle(res);
}

export async function fetchGraphSummary() {
  const res = await fetch(`${BASE}/graph/summary`);
  return handle(res);
}
