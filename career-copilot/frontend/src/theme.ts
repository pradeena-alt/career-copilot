import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#534AB7', light: '#7F77DD', dark: '#3C3489' },
    secondary: { main: '#1D9E75' },
    background: { default: '#F8F7FF', paper: '#FFFFFF' },
    error: { main: '#D85A30' },
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
        contained: { boxShadow: 'none', '&:hover': { boxShadow: '0 2px 8px rgba(83,74,183,0.3)' } },
      },
    },
    MuiCard: {
      styleOverrides: { root: { boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderRadius: 12 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
  },
});
