import { useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import AppHeader from './components/AppHeader';
import SectionNav from './components/SectionNav';
import SearchTab from './components/SearchTab';
import MemoriesTab from './components/MemoriesTab';
import GraphTab from './components/GraphTab';

export default function App() {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppHeader />

      <Box
        sx={{
          background: 'linear-gradient(135deg, #0b2f5c 0%, #1454a3 55%, #2b8fd6 100%)',
          color: '#fff',
          pt: { xs: 4, sm: 5 },
          pb: { xs: 9, sm: 11 },
        }}
      >
        <Container maxWidth="xl">
          <Typography
            sx={{
              fontFamily: "'Sora', sans-serif",
              fontWeight: 700,
              fontSize: { xs: 26, sm: 34 },
              mb: 1,
            }}
          >
            Encuentra tu próximo vuelo
          </Typography>
          <Typography sx={{ color: 'rgba(255, 255, 255, 0.78)', mb: 4, maxWidth: 560, fontSize: 15 }}>
            Compara rutas, horarios y tarifas en tiempo real con el motor de búsqueda de Aerolit.
          </Typography>

          <SectionNav value={tab} onChange={setTab} />
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ mt: { xs: -6, sm: -7 }, pb: 6, position: 'relative', zIndex: 2 }}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: '20px',
            p: { xs: 2, sm: 3.5 },
            boxShadow: '0 24px 60px rgba(11, 47, 92, 0.16)',
          }}
        >
          <Box role="tabpanel" hidden={tab !== 0}>
            {tab === 0 && <SearchTab />}
          </Box>
          <Box role="tabpanel" hidden={tab !== 1}>
            {tab === 1 && <MemoriesTab />}
          </Box>
          <Box role="tabpanel" hidden={tab !== 2}>
            {tab === 2 && <GraphTab />}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
