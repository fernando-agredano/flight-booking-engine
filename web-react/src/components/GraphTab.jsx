import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import WorkspacesIcon from '@mui/icons-material/Workspaces';

import { fetchGraphSummary } from '../api';

const STATS_STYLE = {
  nodos: { icon: ScatterPlotIcon, color: '#1454a3', bg: '#e6f1fb' },
  edges: { icon: AccountTreeIcon, color: '#0d9488', bg: '#e3f6f3' },
  comunidades: { icon: WorkspacesIcon, color: '#e35f2b', bg: '#fdece3' },
};

export default function GraphTab() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchGraphSummary()
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {error && <Alert severity="error">{error}</Alert>}

      {summary && (
        <Paper sx={{ p: 2.5 }} elevation={0}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
            Resumen del grafo (generado por Graphify, cargado en vivo vía{' '}
            <code>GET /api/graph/summary</code>)
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <StatBox label="nodos" value={summary.nodes} />
            <StatBox label="edges" value={summary.edges} />
            <StatBox label="comunidades" value={summary.communities} />
          </Box>
        </Paper>
      )}

      {summary && (
        <Paper sx={{ p: 2.5 }} elevation={0}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
            Nodos más conectados (god-nodes)
          </Typography>
          {summary.godNodes.map((n) => (
            <Box
              key={n.name}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                py: 0.75,
                borderBottom: '1px solid #eef1f5',
                '&:last-child': { borderBottom: 'none' },
              }}
            >
              <Typography sx={{ fontFamily: 'monospace', fontSize: 13.5 }}>{n.name}</Typography>
              <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>{n.edges} edges</Typography>
            </Box>
          ))}
        </Paper>
      )}

      {!summary && !error && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      <Paper sx={{ p: 0, overflow: 'hidden' }} elevation={0}>
        <Box sx={{ p: 2, pb: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Grafo interactivo — servido en vivo por el backend Express desde el{' '}
            <code>graph.html</code> real que generó Graphify
          </Typography>
        </Box>
        <Box sx={{ height: 640, bgcolor: '#ffffff' }}>
          <iframe
            src="/graph/graph.html"
            title="Graphify code graph"
            style={{ width: '100%', height: '100%', border: 'none', background: '#ffffff' }}
          />
        </Box>
      </Paper>
    </Box>
  );
}

function StatBox({ label, value }) {
  const { icon: Icon, color, bg } = STATS_STYLE[label] ?? STATS_STYLE.nodos;
  return (
    <Box
      sx={{
        flex: '1 1 160px',
        borderRadius: '14px',
        border: '1px solid #e9edf2',
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 0.75,
        transition: 'box-shadow 0.15s ease, transform 0.15s ease',
        '&:hover': {
          boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          bgcolor: bg,
          color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 0.5,
        }}
      >
        <Icon fontSize="small" />
      </Box>
      <Typography sx={{ fontFamily: "'Sora', sans-serif", fontSize: 26, fontWeight: 700, color: 'text.primary' }}>
        {value}
      </Typography>
      <Typography
        sx={{
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'text.secondary',
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}
