import { createTheme } from '@mui/material/styles';

export const ntpcTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0056B3', // Primary Blue
      light: '#2196F3', // Light Blue
      dark: '#003087', // Primary Dark Blue
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#1976D2', // Medium Blue
      light: '#90CAF9', // Blue Border
      dark: '#0056B3',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F8FF', // Off White
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0D1B4B', // Dark Blue Text
      secondary: '#1A3A6B', // Medium Blue Text
      disabled: '#546E7A', // Blue Gray
    },
    success: { main: '#0056B3' }, // All alerts/chips use shades of blue
    error: { main: '#1A3A6B' },
    warning: { main: '#1976D2' },
    info: { main: '#2196F3' },
    divider: '#90CAF9', // Blue Border
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, sans-serif',
    h4: { fontWeight: 700, fontSize: '1.5rem', color: '#003087' },
    h5: { fontWeight: 600, fontSize: '1.25rem', color: '#003087' },
    h6: { fontWeight: 600, fontSize: '1rem', color: '#003087' },
    body1: { fontSize: '0.875rem' },
    body2: { fontSize: '0.8rem' },
    caption: { fontSize: '0.75rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': { boxSizing: 'border-box' },
        body: { backgroundColor: '#F5F8FF', margin: 0, padding: 0 },
        '@import': "url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap')",
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#003087',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          padding: '6px 20px',
          fontWeight: 600,
        },
        containedPrimary: {
          backgroundColor: '#0056B3',
          color: '#FFFFFF',
          '&:hover': { backgroundColor: '#003087' },
        },
        containedSecondary: {
          backgroundColor: '#FFFFFF',
          color: '#0056B3',
          border: '1px solid #0056B3',
          '&:hover': { backgroundColor: '#E3F2FD' },
        },
        outlined: {
          borderColor: '#0056B3',
          color: '#0056B3',
          '&:hover': { backgroundColor: '#E3F2FD', borderColor: '#003087' },
        }
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#003087',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.8rem',
            padding: '10px 12px',
            borderRight: '1px solid rgba(255,255,255,0.15)',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:nth-of-type(even)': { backgroundColor: '#F5F8FF' }, // Off White
          '&:hover': { backgroundColor: '#E3F2FD !important' }, // Very Light Blue
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '8px 12px',
          fontSize: '0.8rem',
          borderBottom: '1px solid #90CAF9', // Blue Border
          color: '#0D1B4B',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', variant: 'outlined' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 4,
            fontSize: '0.875rem',
            backgroundColor: '#FFFFFF',
            '& fieldset': { borderColor: '#90CAF9' },
            '&:hover fieldset': { borderColor: '#0056B3' },
            '&.Mui-focused fieldset': { borderColor: '#003087' },
          },
          '& .MuiInputBase-input::placeholder': { color: '#546E7A' },
        },
      },
    },
    MuiSelect: {
      defaultProps: { size: 'small' },
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          '& fieldset': { borderColor: '#90CAF9' },
          '&:hover fieldset': { borderColor: '#0056B3' },
          '&.Mui-focused fieldset': { borderColor: '#003087' },
        }
      }
    },
    MuiFormLabel: {
      styleOverrides: {
        root: { fontSize: '0.8rem', fontWeight: 600, color: '#1A3A6B' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 4px rgba(0,48,135,0.12)',
          borderRadius: 4,
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.7rem' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 6 },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          backgroundColor: '#003087',
          color: '#FFFFFF',
          padding: '12px 20px',
          fontSize: '1rem',
          fontWeight: 700,
        },
      },
    },
  },
});
