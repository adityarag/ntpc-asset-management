import {
  Box, Typography, Paper, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Chip, CircularProgress,
  Button, Divider,
} from '@mui/material';
import { FileDownload, Refresh } from '@mui/icons-material';
import { useGetAssetSummaryQuery } from '../../api/assetReportApi';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';

export default function AssetReportPage() {
  const { data, isLoading, refetch } = useGetAssetSummaryQuery();
  const summary = data?.data?.summary || [];
  const grand = data?.data?.grandTotal;
  const employeeTotal = data?.data?.employeeTotal || 0;
  const token = useSelector((s: RootState) => s.auth.token);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Asset Report Page...</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined" startIcon={<Refresh />} size="small"
            onClick={() => refetch()}
          >
            Refresh
          </Button>
          <Button
            variant="contained" color="primary" startIcon={<FileDownload />} size="small"
            onClick={() => window.open(`http://localhost:5000/api/reports/assets?token=${token || ''}`, '_blank')}
          >
            Export Excel
          </Button>
        </Box>
      </Box>

      {/* Summary Cards Row */}
      {!isLoading && grand && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mb: 3 }}>
          {[
            { label: 'Total Assets', value: grand.total, color: '#003087', bg: '#E3F2FD' },
            { label: 'Issued Assets', value: grand.issued, color: '#0056B3', bg: '#F5F8FF' },
            { label: 'Available Assets', value: grand.available, color: '#1976D2', bg: '#E3F2FD' },
            { label: 'Total Employees', value: employeeTotal, color: '#2196F3', bg: '#F5F8FF' },
          ].map((card) => (
            <Paper key={card.label} elevation={2} sx={{ p: 2.5, borderTop: `4px solid ${card.color}`, backgroundColor: card.bg }}>
              <Typography variant="h4" sx={{ fontWeight: 800, color: card.color, mb: 0.5 }}>{card.value}</Typography>
              <Typography variant="body2" sx={{ color: '#424242', fontWeight: 600 }}>{card.label}</Typography>
            </Paper>
          ))}
        </Box>
      )}

      {/* Main Summary Table */}
      <Paper elevation={2}>
        <Box sx={{ p: 2, borderBottom: '1px solid #E0E0E0', backgroundColor: '#F5F5F5' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#212121' }}>
            Asset-wise Summary
          </Typography>
          <Typography variant="caption" sx={{ color: '#757575' }}>
            Live count from database — refreshes every time you load this page
          </Typography>
        </Box>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 55 }}>S.No</TableCell>
                  <TableCell>Asset Type</TableCell>
                  <TableCell align="center" sx={{ width: 130 }}>Total</TableCell>
                  <TableCell align="center" sx={{ width: 130 }}>Issued</TableCell>
                  <TableCell align="center" sx={{ width: 130 }}>Available</TableCell>
                  <TableCell align="center" sx={{ width: 130 }}>Utilization %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summary.map((row, idx) => {
                  const utilization = row.total > 0 ? Math.round((row.issued / row.total) * 100) : 0;
                  return (
                    <TableRow key={row.assetType}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.assetType}</TableCell>
                      <TableCell align="center">
                        <Chip label={row.total} size="small" color="primary" variant="outlined" />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={row.issued} size="small" color={row.issued > 0 ? 'warning' : 'default'} />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={row.available} size="small" color={row.available > 0 ? 'success' : 'error'} />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                          <Box sx={{ width: 60, height: 6, backgroundColor: '#E0E0E0', borderRadius: 3 }}>
                            <Box sx={{ width: `${utilization}%`, height: '100%', backgroundColor: utilization > 80 ? '#003087' : utilization > 50 ? '#0056B3' : '#2196F3', borderRadius: 3 }} />
                          </Box>
                          <Typography variant="caption" sx={{ fontWeight: 600, minWidth: 35 }}>{utilization}%</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Grand Total Row */}
                {grand && (
                  <>
                    <TableRow>
                      <TableCell colSpan={6} sx={{ p: 0 }}><Divider /></TableCell>
                    </TableRow>
                    <TableRow sx={{ backgroundColor: '#003087 !important' }}>
                      <TableCell sx={{ color: '#FFFFFF', fontWeight: 700 }}></TableCell>
                      <TableCell sx={{ color: '#FFFFFF', fontWeight: 700 }}>GRAND TOTAL</TableCell>
                      <TableCell align="center" sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem' }}>{grand.total}</TableCell>
                      <TableCell align="center" sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem' }}>{grand.issued}</TableCell>
                      <TableCell align="center" sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem' }}>{grand.available}</TableCell>
                      <TableCell align="center" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        {grand.total > 0 ? Math.round((grand.issued / grand.total) * 100) : 0}%
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Note */}
      <Box sx={{ mt: 2, p: 2, backgroundColor: '#E3F2FD', borderRadius: 1, border: '1px solid #BBDEFB' }}>
        <Typography variant="caption" sx={{ color: '#1565C0', fontWeight: 600 }}>
          ℹ️ This report reflects live data from the database. All asset counts are real-time.
          Use the REPORT menu for detailed issue/return/employee reports with Excel export.
        </Typography>
      </Box>
    </Box>
  );
}
