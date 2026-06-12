import { useState } from 'react';
import {
  Box, Typography, Paper, Button, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Chip, TextField, Divider,
} from '@mui/material';
import { FileDownload, Assessment } from '@mui/icons-material';
import { useGetIssuesQuery } from '../../api/issueApi';

const ASSET_TYPES = ['COMPUTER', 'PRINTER', 'NETWORK', 'UPS', 'CCTV', 'OTHER'];

export default function ReportPage() {
  const [selectedType, setSelectedType] = useState('COMPUTER');
  const [statusFilter, setStatusFilter] = useState('');
  const [page] = useState(1);

  const { data, isLoading } = useGetIssuesQuery({
    assetType: selectedType,
    ...(statusFilter && { status: statusFilter }),
    page,
    limit: 100,
  });

  const records = data?.data || [];
  const total = data?.meta?.total || 0;

  const getAssetSerial = (row: Record<string, unknown>) => {
    const asset =
      row['computer'] || row['printer'] || row['networkDevice'] ||
      row['upsDevice'] || row['cctvDevice'] || row['otherComponent'];
    return (asset as { serialNumber?: string })?.serialNumber || '-';
  };

  const getAssetNumber = (row: Record<string, unknown>) => {
    const asset =
      row['computer'] || row['printer'] || row['networkDevice'] ||
      row['upsDevice'] || row['cctvDevice'] || row['otherComponent'];
    return (asset as { assetNumber?: string })?.assetNumber || '-';
  };

  const handleExcelExport = () => {
    const params = new URLSearchParams({ assetType: selectedType, ...(statusFilter ? { status: statusFilter } : {}) });
    window.open(`http://localhost:5000/api/reports/assets?${params}`, '_blank');
  };

  const handleIssueReportExport = () => {
    window.open('http://localhost:5000/api/reports/issues', '_blank');
  };

  const handleEmployeeReportExport = () => {
    window.open('http://localhost:5000/api/reports/employees', '_blank');
  };

  const handleWarrantyReport = () => {
    window.open('http://localhost:5000/api/reports/warranty', '_blank');
  };

  const handleDisposedReport = () => {
    window.open('http://localhost:5000/api/reports/disposed', '_blank');
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>Report Page...</Typography>

      {/* Quick Export Buttons */}
      <Paper elevation={2} sx={{ p: 2.5, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#003087', fontWeight: 700, borderBottom: '2px solid #003087', pb: 1 }}>
          Quick Reports
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button variant="contained" startIcon={<FileDownload />} onClick={handleExcelExport} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Asset Register (Excel)
          </Button>
          <Button variant="contained" startIcon={<FileDownload />} onClick={handleIssueReportExport} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Issue Register (Excel)
          </Button>
          <Button variant="contained" startIcon={<FileDownload />} onClick={handleEmployeeReportExport} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Employee-wise Assets
          </Button>
          <Button variant="contained" startIcon={<FileDownload />} onClick={handleWarrantyReport} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Warranty Expiry Report
          </Button>
          <Button variant="contained" startIcon={<FileDownload />} onClick={handleDisposedReport} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Disposed Assets Report
          </Button>
          <Button variant="contained" startIcon={<FileDownload />} onClick={() => window.open('http://localhost:5000/api/reports/stock', '_blank')} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
            Stock Report (Excel)
          </Button>
        </Box>
      </Paper>

      {/* Filtered Issue Report */}
      <Paper elevation={2} sx={{ p: 2.5, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, color: '#003087', fontWeight: 700, borderBottom: '2px solid #003087', pb: 1 }}>
          Issue Register — Filter &amp; View
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          {ASSET_TYPES.map((t) => {
            const isActive = selectedType === t;
            return (
              <Button
                key={t} size="small"
                onClick={() => setSelectedType(t)}
                sx={{
                  minWidth: 100,
                  backgroundColor: isActive ? '#003087' : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : '#0056B3',
                  border: '1px solid #0056B3',
                  '&:hover': {
                    backgroundColor: isActive ? '#003087' : '#E3F2FD',
                  }
                }}
              >
                {t}
              </Button>
            );
          })}
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <TextField
            select size="small" label="Status Filter" value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ width: 180 }}
            SelectProps={{ native: true }}
          >
            <option value="">All Statuses</option>
            <option value="ISSUED">Issued</option>
            <option value="RETURNED">Returned</option>
            <option value="TRANSFERRED">Transferred</option>
          </TextField>
          <Button variant="outlined" startIcon={<FileDownload />} onClick={handleExcelExport} size="small" sx={{ borderColor: '#0056B3', color: '#0056B3' }}>
            Export Filtered
          </Button>
          <Chip label={`${total} records`} size="small" sx={{ backgroundColor: '#003087', color: '#FFFFFF' }} />
        </Box>
      </Paper>

      {/* Data Table */}
      <Paper elevation={2}>
        <TableContainer sx={{ maxHeight: 500 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 55 }}>S.No</TableCell>
                <TableCell>Employee</TableCell>
                <TableCell>Emp ID</TableCell>
                <TableCell>Asset Type</TableCell>
                <TableCell>Serial No.</TableCell>
                <TableCell>Asset No.</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Issue Date</TableCell>
                <TableCell>Return Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>Loading...</TableCell></TableRow>
              ) : records.length === 0 ? (
                <TableRow><TableCell colSpan={10} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No records found for selected filter</TableCell></TableRow>
              ) : (
                records.map((row, idx) => {
                  const r = row as unknown as Record<string, unknown>;
                  const emp = r['employee'] as { name?: string; employeeId?: string } | undefined;
                  const loc = r['location'] as { name?: string } | undefined;
                  return (
                    <TableRow key={String(r['id'])}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>{emp?.name || '-'}</TableCell>
                      <TableCell>{emp?.employeeId || '-'}</TableCell>
                      <TableCell><Chip label={String(r['assetType'])} size="small" variant="outlined" /></TableCell>
                      <TableCell>{getAssetSerial(r)}</TableCell>
                      <TableCell>{getAssetNumber(r)}</TableCell>
                      <TableCell>{loc?.name || '-'}</TableCell>
                      <TableCell>{r['issueDate'] ? new Date(String(r['issueDate'])).toLocaleDateString('en-IN') : '-'}</TableCell>
                      <TableCell>{r['returnDate'] ? new Date(String(r['returnDate'])).toLocaleDateString('en-IN') : '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={String(r['status'])}
                          size="small"
                          sx={{
                            backgroundColor: String(r['status']) === 'ISSUED' ? '#1976D2' : String(r['status']) === 'RETURNED' ? '#546E7A' : '#0056B3',
                            color: '#FFFFFF',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
