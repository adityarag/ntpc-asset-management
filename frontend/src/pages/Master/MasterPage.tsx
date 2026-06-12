import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import {
  Person, Computer, Print, Router, Battery90,
  Videocam, Extension, LocationOn,
} from '@mui/icons-material';

const MASTER_ITEMS = [
  { label: 'Employee', icon: Person, path: '/master/employees', color: '#0056B3' },
  { label: 'Computer', icon: Computer, path: '/master/computers', color: '#0056B3' },
  { label: 'Printer / Scanner', icon: Print, path: '/master/printers', color: '#0056B3' },
  { label: 'Network Equipment', icon: Router, path: '/master/network', color: '#0056B3' },
  { label: 'UPS', icon: Battery90, path: '/master/ups', color: '#0056B3' },
  { label: 'CCTV', icon: Videocam, path: '/master/cctv', color: '#0056B3' },
  { label: 'Other Components', icon: Extension, path: '/master/other', color: '#0056B3' },
];

export default function MasterPage() {
  const navigate = useNavigate();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 700, textAlign: 'center', color: '#003087' }}>
        Master Page
      </Typography>

      {/* Blue Circular Icons — exactly like screenshots */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          justifyContent: 'center',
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
                  boxShadow: '0 8px 32px rgba(0,48,135,0.4)',
                },
                '&:hover .label': {
                  color: '#0056B3',
                },
                transition: 'all 0.2s',
              }}
            >
              {/* Blue Circle */}
              <Box
                className="icon-circle"
                sx={{
                  width: 110,
                  height: 110,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 35%, #2196F3, #0056B3 60%, #003087)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 20px rgba(0,48,135,0.35)',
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
