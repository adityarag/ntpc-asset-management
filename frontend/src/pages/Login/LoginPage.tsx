import { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert,
  InputAdornment, IconButton, CircularProgress,
} from '@mui/material';
import { Visibility, VisibilityOff, Security } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../api/authApi';
import { setCredentials } from '../../app/authSlice';
import { useSnackbar } from 'notistack';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const result = await login({ username, password }).unwrap();
      dispatch(setCredentials({ token: result.data.token, user: result.data.user }));
      enqueueSnackbar('Login successful. Welcome!', { variant: 'success' });
      navigate('/');
    } catch (err: unknown) {
      const rtkError = err as any;
      let msg = 'Invalid username or password.';
      if (rtkError.status === 'FETCH_ERROR') {
        msg = 'Unable to connect to the server. The database or backend might be offline.';
      } else if (rtkError.status === 500) {
        msg = 'Internal Server Error: The database connection might be down.';
      } else if (rtkError?.data?.message) {
        msg = rtkError.data.message;
      }
      setError(msg);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 40%, #1976D2 70%, #1E88E5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {/* NTPC Logo */}
      <Box sx={{ textAlign: 'center' }}>
        <Box
          sx={{
            width: 80,
            height: 80,
            backgroundColor: '#FFFFFF',
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          }}
        >
          <Typography
            sx={{
              color: '#1565C0',
              fontWeight: 900,
              fontSize: '1rem',
              lineHeight: 1.2,
              textAlign: 'center',
              fontFamily: 'serif',
            }}
          >
            एनटीपीसी<br />NTPC
          </Typography>
        </Box>
        <Typography variant="h5" sx={{ color: '#FFFFFF', fontWeight: 700, letterSpacing: 1 }}>
          NTPC IT Asset Management
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
          National Thermal Power Corporation
        </Typography>
      </Box>

      {/* Login Card */}
      <Paper
        elevation={8}
        sx={{
          p: 4,
          width: 380,
          borderRadius: 2,
          boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <Security sx={{ color: '#1565C0' }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1565C0' }}>
            System Login
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2, fontSize: '0.8rem' }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: '#424242', display: 'block', mb: 0.5 }}>
              USERNAME *
            </Typography>
            <TextField
              fullWidth
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              autoFocus
              id="login-username"
            />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: '#424242', display: 'block', mb: 0.5 }}>
              PASSWORD *
            </Typography>
            <TextField
              fullWidth
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              id="login-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            fullWidth
            size="large"
            disabled={isLoading}
            id="login-submit"
            sx={{ mt: 1, py: 1.2, fontSize: '0.9rem', fontWeight: 700, letterSpacing: 1 }}
          >
            {isLoading ? <CircularProgress size={22} color="inherit" /> : 'LOGIN'}
          </Button>
        </Box>
      </Paper>

      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
        © {new Date().getFullYear()} NTPC Limited. All rights reserved.
      </Typography>
    </Box>
  );
}
