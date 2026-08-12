import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import FlightIcon from '@mui/icons-material/Flight';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import ConnectingAirportsIcon from '@mui/icons-material/ConnectingAirports';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';

import { searchFlights, createBooking, cancelBooking } from '../api';

const COUPONS = [
  { code: '', label: 'Sin cupón' },
  { code: 'SAVE10', label: 'SAVE10 (10%)' },
  { code: 'FLAT25', label: 'FLAT25 ($25 flat)' },
];

export default function SearchTab() {
  const [form, setForm] = useState({
    origin: 'GDL',
    destination: 'CUN',
    date: '2026-09-01',
    passengers: 2,
  });
  const [results, setResults] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);
  const [refund, setRefund] = useState(null);

  async function handleSearch() {
    setLoading(true);
    setError(null);
    setBooking(null);
    setRefund(null);
    try {
      const data = await searchFlights({
        origin: form.origin,
        destination: form.destination,
        date: form.date,
        cabinClass: 'economy',
        passengers: form.passengers,
      });
      setResults(data.results);
      setSelectedIndex(0);
    } catch (err) {
      setError(err.message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleBook() {
    if (!results) return;
    setLoading(true);
    setError(null);
    try {
      const chosen = results[selectedIndex];
      const data = await createBooking({
        itinerary: chosen.itinerary,
        cabinClass: 'economy',
        passengers: form.passengers,
        couponCode: coupon || null,
        departureDate: `${chosen.itinerary[0].date}T${chosen.itinerary[0].departTime}:00`,
      });
      setBooking(data.booking);
      setRefund(null);
      // Real-time effect: re-run the same search so seat availability
      // reflects the booking that was just committed on the server.
      const fresh = await searchFlights({
        origin: form.origin,
        destination: form.destination,
        date: form.date,
        cabinClass: 'economy',
        passengers: form.passengers,
      });
      setResults(fresh.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!booking) return;
    setLoading(true);
    setError(null);
    try {
      const data = await cancelBooking(booking.pnr, '2026-08-01T00:00:00');
      setRefund(data.refund);
      const fresh = await searchFlights({
        origin: form.origin,
        destination: form.destination,
        date: form.date,
        cabinClass: 'economy',
        passengers: form.passengers,
      });
      setResults(fresh.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const chosen = results ? results[selectedIndex] : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          bgcolor: '#fafcfe',
        }}
      >
        <Typography
          sx={{
            fontFamily: "'Sora', sans-serif",
            fontWeight: 600,
            fontSize: 15,
            color: 'text.primary',
            mb: 1.75,
          }}
        >
          ¿A dónde quieres viajar?
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="Origen"
              value={form.origin}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FlightTakeoffIcon fontSize="small" sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="GDL">GDL</MenuItem>
              <MenuItem value="MEX">MEX</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="Destino"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FlightLandIcon fontSize="small" sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="CUN">CUN</MenuItem>
              <MenuItem value="MEX">MEX</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              type="date"
              label="Fecha"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarTodayIcon fontSize="small" sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="Pasajeros"
              value={form.passengers}
              onChange={(e) => setForm({ ...form, passengers: parseInt(e.target.value, 10) })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon fontSize="small" sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                ),
              }}
            >
              {[1, 2, 3].map((n) => (
                <MenuItem key={n} value={n}>
                  {n} {n === 1 ? 'pasajero' : 'pasajeros'}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <Button
              fullWidth
              variant="contained"
              color="secondary"
              size="large"
              onClick={handleSearch}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <SearchIcon />}
              sx={{ height: 48 }}
            >
              Buscar vuelos
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {results && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {results.map((r, i) => {
            const stops = r.stops;
            const route = r.itinerary.map((leg) => `${leg.origin} → ${leg.destination}`).join(', ');
            const selected = i === selectedIndex;
            return (
              <Paper
                key={i}
                onClick={() => setSelectedIndex(i)}
                elevation={0}
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  borderRadius: '14px',
                  border: selected ? '2px solid #1454a3' : '1px solid #e2e8f0',
                  transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                  '&:hover': {
                    boxShadow: '0 6px 18px rgba(11, 47, 92, 0.1)',
                    borderColor: '#1454a3',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      bgcolor: stops === 0 ? '#e6f1fb' : '#f4f6f9',
                      color: stops === 0 ? '#0b2f5c' : 'text.secondary',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {stops === 0 ? <FlightIcon fontSize="small" /> : <ConnectingAirportsIcon fontSize="small" />}
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 500, fontSize: 15 }}>{route}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {stops === 0 ? 'Directo' : `${stops} escala`} · sale {r.itinerary[0].departTime}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  {i === 0 && <Chip label="Más barato" size="small" color="primary" sx={{ mb: 0.5 }} />}
                  <Typography sx={{ fontWeight: 500, fontSize: 17 }}>
                    ${r.estimatedFare.total.toLocaleString()}
                  </Typography>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}

      {chosen && (
        <Paper sx={{ p: 2.5 }} elevation={0}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
            Resumen de tarifa · itinerario seleccionado
          </Typography>
          <Row label="Subtotal" value={`$${chosen.estimatedFare.subtotal.toLocaleString()}`} />
          <Row label="Recargo por escala" value={`$${chosen.estimatedFare.surcharges.toLocaleString()}`} />
          <Row label="Impuestos" value={`$${chosen.estimatedFare.taxes.toLocaleString()}`} />
          <Divider sx={{ my: 1 }} />
          <Row label="Total (sin cupón)" value={`$${chosen.estimatedFare.total.toLocaleString()}`} bold />

          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              label="Cupón"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
            >
              {COUPONS.map((c) => (
                <MenuItem key={c.code} value={c.code}>{c.label}</MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              onClick={handleBook}
              disabled={loading}
              startIcon={<ConfirmationNumberIcon />}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Confirmar
            </Button>
          </Box>
        </Paper>
      )}

      {booking && (
        <Alert
          severity="success"
          action={
            !refund && (
              <Button color="inherit" size="small" onClick={handleCancel} disabled={loading}>
                Cancelar
              </Button>
            )
          }
        >
          Reserva confirmada. PNR <strong>{booking.pnr}</strong> · total pagado $
          {booking.fare.total.toLocaleString()}
        </Alert>
      )}

      {refund && (
        <Alert severity="info">
          Reembolso procesado: ${refund.refundAmount.toLocaleString()} ({refund.refundRate * 100}% de lo pagado)
        </Alert>
      )}
    </Box>
  );
}

function Row({ label, value, bold }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.4 }}>
      <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>{label}</Typography>
      <Typography sx={{ fontWeight: bold ? 500 : 400, fontSize: bold ? 15 : 14 }}>{value}</Typography>
    </Box>
  );
}
