import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import InfoIcon from '@mui/icons-material/Info';
import BuildIcon from '@mui/icons-material/Build';

import { fetchMemories } from '../api';

export default function MemoriesTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMemories()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Paper sx={{ p: 2.5 }} elevation={0}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Memorias guardadas en Engram para este proyecto — cargadas en vivo desde{' '}
          <code>.engram-demo/memories-export.json</code> vía <code>GET /api/memories</code>
        </Typography>
      </Paper>

      {data.observations.map((m) => (
        <Paper key={m.id} sx={{ p: 2, display: 'flex', gap: 1.5 }} elevation={0}>
          <Avatar
            sx={{
              width: 30,
              height: 30,
              bgcolor: m.type === 'fix' ? '#eaf3de' : '#e6f1fb',
              color: m.type === 'fix' ? '#3b6d11' : '#0c447c',
            }}
          >
            {m.type === 'fix' ? <BuildIcon sx={{ fontSize: 16 }} /> : <InfoIcon sx={{ fontSize: 16 }} />}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 500, fontSize: 14.5 }}>{m.title}</Typography>
              <Chip
                label={m.type}
                size="small"
                sx={{
                  height: 20,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  bgcolor: m.type === 'fix' ? '#eaf3de' : '#e6f1fb',
                  color: m.type === 'fix' ? '#3b6d11' : '#0c447c',
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 13.5, color: 'text.secondary', mt: 0.5, lineHeight: 1.55 }}>
              {m.content}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: 'text.disabled', mt: 0.75, fontFamily: 'monospace' }}>
              {m.sync_id} · {m.created_at}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}
