import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import Slider from 'react-slick';

const slides = [
  { title: 'NTPC IT Asset Management System', subtitle: 'Manage · Track · Report', bg: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 60%, #0277BD 100%)' },
  { title: 'Complete Asset Lifecycle Tracking', subtitle: 'From Purchase to Disposal', bg: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 60%, #388E3C 100%)' },
  { title: 'Issue · Return · Transfer Assets', subtitle: 'Real-time Assignment Management', bg: 'linear-gradient(135deg, #4A148C 0%, #6A1B9A 60%, #7B1FA2 100%)' },
  { title: 'Generate Reports & Analytics', subtitle: 'Excel & PDF Export', bg: 'linear-gradient(135deg, #BF360C 0%, #D84315 60%, #E64A19 100%)' },
];

const sliderSettings = {
  dots: true,
  infinite: true,
  speed: 600,
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 4000,
  arrows: false,
};

export default function HomePage() {
  const navigate = useNavigate();

  // Vite 8 / Rolldown ESM interop fix for react-slick
  const SliderComponent = (Slider as any).default || Slider;

  return (
    <Box>
      {/* Image Slider — matches screenshots */}
      <Paper elevation={2} sx={{ mb: 3, overflow: 'hidden', borderRadius: 2 }}>
        <SliderComponent {...sliderSettings}>
          {slides.map((slide, i) => (
            <Box key={i}>
              <Box
                sx={{
                  height: 340,
                  background: slide.bg,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Grid overlay effect like datacenter photo */}
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 40px)',
                  }}
                />
                <Typography
                  variant="h4"
                  sx={{ color: '#FFFFFF', fontWeight: 700, textAlign: 'center', textShadow: '0 2px 8px rgba(0,0,0,0.4)', zIndex: 1 }}
                >
                  {slide.title}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ color: 'rgba(255,255,255,0.85)', mt: 1, fontWeight: 400, textAlign: 'center', zIndex: 1 }}
                >
                  {slide.subtitle}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'rgba(255,255,255,0.5)', mt: 3, letterSpacing: 2, textTransform: 'uppercase', zIndex: 1 }}
                >
                  NTPC Digital IT Asset Management System
                </Typography>
              </Box>
            </Box>
          ))}
        </SliderComponent>
      </Paper>

      {/* Quick Nav Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 2,
        }}
      >
        {[
          { label: 'Master', path: '/master', color: '#1565C0', desc: 'Add assets & employees' },
          { label: 'Issue Reg', path: '/issue-reg', color: '#2E7D32', desc: 'Issue / Return / Transfer' },
          { label: 'Stock Reg', path: '/stock-reg', color: '#4527A0', desc: 'Stock purchase records' },
          { label: 'Sundry Pur', path: '/sundry-pur', color: '#BF360C', desc: 'Sundry purchases' },
          { label: 'Report', path: '/report', color: '#00695C', desc: 'Generate reports' },
          { label: 'Asset Report', path: '/asset-report', color: '#F57F17', desc: 'Live asset summary' },
        ].map((item) => (
          <Paper
            key={item.path}
            elevation={2}
            onClick={() => navigate(item.path)}
            sx={{
              p: 2.5,
              cursor: 'pointer',
              borderTop: `4px solid ${item.color}`,
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 16px rgba(0,0,0,0.15)' },
              transition: 'all 0.2s',
              textAlign: 'center',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, color: item.color, mb: 0.5 }}>
              {item.label}
            </Typography>
            <Typography variant="caption" sx={{ color: '#757575' }}>
              {item.desc}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
