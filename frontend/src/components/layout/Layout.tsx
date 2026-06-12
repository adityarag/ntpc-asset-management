import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar, Toolbar, Box, Button, Typography, Container,
} from '@mui/material';
import { clearCredentials } from '../../app/authSlice';
import type { RootState } from '../../app/store';

const NAV_ITEMS = [
  { label: 'HOME', path: '/' },
  { label: 'MASTER', path: '/master' },
  { label: 'ISSUE-REG', path: '/issue-reg' },
  { label: 'STOCK-REG', path: '/stock-reg' },
  { label: 'SUNDRY-PUR', path: '/sundry-pur' },
  { label: 'REPORT', path: '/report' },
  { label: 'A_REPORT', path: '/asset-report' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  const handleLogout = () => {
    dispatch(clearCredentials());
    navigate('/login');
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#F5F5F5' }}>
      {/* ─── Top Header with NTPC Logo ─── */}
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E0E0E0',
          px: 3,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        {/* NTPC Logo placeholder */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
          }}
          onClick={() => navigate('/')}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              backgroundColor: '#1565C0',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #0D47A1',
            }}
          >
            <Typography
              sx={{
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: '0.75rem',
                lineHeight: 1,
                textAlign: 'center',
                fontFamily: 'serif',
              }}
            >
              एनटीपीसी<br />NTPC
            </Typography>
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: '#1565C0',
              letterSpacing: 0.5,
              fontFamily: 'serif',
            }}
          >
            Inventory
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        {user && (
          <Typography variant="caption" sx={{ color: '#616161' }}>
            Welcome, <strong>{user.fullName}</strong>
          </Typography>
        )}
      </Box>

      {/* ─── Black Navigation Bar (matches screenshots) ─── */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#000000' }}>
        <Toolbar variant="dense" sx={{ minHeight: 40, gap: 0.5, px: 2 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Button
                key={item.label}
                onClick={() => navigate(item.path)}
                size="small"
                sx={{
                  color: '#FFFFFF',
                  fontSize: '0.75rem',
                  fontWeight: isActive ? 700 : 500,
                  px: 1.5,
                  py: 0.5,
                  minWidth: 'auto',
                  borderRadius: 0,
                  backgroundColor: isActive ? '#1565C0' : 'transparent',
                  borderBottom: isActive ? '2px solid #42A5F5' : '2px solid transparent',
                  '&:hover': {
                    backgroundColor: '#1565C0',
                    borderBottom: '2px solid #42A5F5',
                  },
                  transition: 'all 0.2s',
                }}
              >
                {item.label}
              </Button>
            );
          })}
          <Box sx={{ flex: 1 }} />
          <Button
            onClick={handleLogout}
            size="small"
            sx={{
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 600,
              px: 1.5,
              borderRadius: 0,
              '&:hover': { backgroundColor: '#C62828' },
            }}
          >
            LOGOUT
          </Button>
        </Toolbar>
      </AppBar>

      {/* ─── Page Content ─── */}
      <Container maxWidth={false} sx={{ py: 3, px: 3 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
