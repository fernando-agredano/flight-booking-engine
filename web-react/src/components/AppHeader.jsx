import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FlightIcon from '@mui/icons-material/Flight';

export default function AppHeader() {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(11, 47, 92, 0.08)',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: { xs: 76, sm: 84 }, py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1 }}>
            <FlightIcon
              sx={{
                color: '#1454a3',
                fontSize: 40,
                transform: 'rotate(-45deg)',
                flexShrink: 0,
              }}
            />
            <Box>
              <Typography
                sx={{
                  fontFamily: "'Sora', sans-serif",
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: '-0.02em',
                  color: '#0b2f5c',
                  lineHeight: 1.1,
                }}
              >
                Aerolit<span style={{ color: '#ff7a45' }}>.</span>
              </Typography>
              <Typography
                sx={{
                  fontSize: 10.5,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  fontWeight: 700,
                }}
              >
                Flight Search Engine
              </Typography>
            </Box>
          </Box>

          <Typography
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#15803d',
            }}
          >
            API en vivo
          </Typography>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
