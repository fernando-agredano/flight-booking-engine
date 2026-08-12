import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1454a3', dark: '#0b2f5c', light: '#4a90d9', contrastText: '#ffffff' },
    secondary: { main: '#ff7a45', dark: '#e35f2b', light: '#ff9d70', contrastText: '#ffffff' },
    success: { main: '#15803d' },
    background: { default: '#f4f6f9', paper: '#ffffff' },
    text: { primary: '#132a3a', secondary: '#5b6b7a' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h2: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h3: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h4: { fontFamily: "'Sora', sans-serif", fontWeight: 700 },
    h5: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    h6: { fontFamily: "'Sora', sans-serif", fontWeight: 600 },
    button: { fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid #e9edf2',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 10,
          fontWeight: 600,
        },
        containedPrimary: {
          boxShadow: '0 8px 18px rgba(20, 84, 163, 0.28)',
        },
        containedSecondary: {
          boxShadow: '0 8px 18px rgba(255, 122, 69, 0.35)',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: { textTransform: 'none' },
      },
    },
  },
});
