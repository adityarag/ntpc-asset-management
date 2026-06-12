import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import {
  Person, Computer, Print, Router, Battery90,
  Videocam, Extension, LocationOn,
} from '@mui/icons-material';

const MASTER_ITEMS = [
  { label: 'Employee', icon: Person, path: '/master/employees', color: '#1565C0' },
  { label: 'Computer', icon: Computer, path: '/master/computers', color: '#1565C0' },
  { label: 'Printer / Scanner', icon: Print, path: '/master/printers', color: '#1565C0' },
  { label: 'Network Equipment', icon: Router, path: '/master/network', color: '#1565C0' },
  { label: 'UPS', icon: Battery90, path: '/master/ups', color: '#1565C0' },
  { label: 'CCTV', icon: Videocam, path: '/master/cctv', color: '#1565C0' },
  { label: 'Other Components', icon: Extension, path: '/master/other', color: '#1565C0' },
  { label: 'Locations', icon: LocationOn, path: '/master/locations', color: '#1565C0' },
];

export default function MasterPage() {
  const navigate = useNavigate();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 700, textAlign: 'center', color: '#212121' }}>
        Master Page
      </Typography>

      {/* Blue Circular Icons — exactly like screenshots */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: 4,
          maxWidth: 900,
          mx: 'auto',
          px: 2,
        }}
      >
        {MASTER_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Box
              key={item.path}
              onClick={() => navigate(item.path)}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                '&:hover .icon-circle': {
                  transform: 'scale(1.08)',
                  boxShadow: '0 8px 32px rgba(21,101,192,0.4)',
                },
                '&:hover .label': {
                  color: '#1565C0',
                },
                transition: 'all 0.2s',
              }}
            >
              {/* Blue Circle — matches screenshots exactly */}
              <Box
                className="icon-circle"
                sx={{
                  width: 110,
                  height: 110,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 35%, #42A5F5, #1565C0 60%, #0D47A1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 20px rgba(21,101,192,0.35)',
                  transition: 'all 0.2s ease',
                  border: '3px solid rgba(255,255,255,0.2)',
                }}
              >
                <Icon sx={{ fontSize: 52, color: '#FFFFFF', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
              </Box>
              <Typography
                className="label"
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: '#424242',
                  textAlign: 'center',
                  transition: 'color 0.2s',
                }}
              >
                {item.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
