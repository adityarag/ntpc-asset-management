import { useState } from 'react';
import {
  Box, Typography, Paper, Button, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Chip, TextField, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Tooltip, MenuItem,
} from '@mui/material';
import { Edit, FileDownload, History as HistoryIcon } from '@mui/icons-material';
import { useGetIssuesQuery, useUpdateAssignmentMutation, IssueRecord } from '../../api/issueApi';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { useSnackbar } from 'notistack';
import AssetHistoryDialog from '../../components/common/AssetHistoryDialog';

const ASSET_TYPES = ['COMPUTER', 'PRINTER', 'NETWORK', 'UPS', 'CCTV', 'OTHER'];
const LOCATION_OPTIONS = [
  { value: 'PLANT_AREA', label: 'Plant Area' },
  { value: 'ADMIN_BUILDING', label: 'Admin Building' },
  { value: 'SERVICE_BUILDING', label: 'Service Building' },
  { value: 'TOWNSHIP', label: 'Township' },
];

export default function ReportPage() {
  const [selectedType, setSelectedType] = useState('COMPUTER');
  const [statusFilter, setStatusFilter] = useState('');
  const [page] = useState(1);
  const token = useSelector((s: RootState) => s.auth.token);
  const { enqueueSnackbar } = useSnackbar();

  const { data, isLoading } = useGetIssuesQuery({
    assetType: selectedType,
    ...(statusFilter && { status: statusFilter }),
    page,
    limit: 100,
  });

  const [updateAssignment, { isLoading: isUpdating }] = useUpdateAssignmentMutation();

  const [editRecord, setEditRecord] = useState<IssueRecord | null>(null);
  const [historyDialog, setHistoryDialog] = useState<{ open: boolean; assetType: string; assetId: string }>({ open: false, assetType: '', assetId: '' });
  const [formValues, setFormValues] = useState({
    location: 'PLANT_AREA',
    subLocation: '',
    remarks: '',
    issueDate: '',
    returnDate: '',
    status: 'ISSUED',
  });

  const handleEditClick = (row: IssueRecord) => {
    setEditRecord(row);
    setFormValues({
      location: row.location || 'PLANT_AREA',
      subLocation: row.subLocation || '',
      remarks: row.remarks || '',
      issueDate: row.issueDate ? new Date(row.issueDate).toISOString().split('T')[0] : '',
      returnDate: row.returnDate ? new Date(row.returnDate).toISOString().split('T')[0] : '',
      status: row.status || 'ISSUED',
    });
  };

  const handleUpdateSubmit = async () => {
    if (!editRecord) return;
    try {
      await updateAssignment({
        id: editRecord.id,
        location: formValues.location as any,
        subLocation: formValues.subLocation,
        remarks: formValues.remarks,
        issueDate: formValues.issueDate || undefined,
        returnDate: formValues.returnDate || null,
        status: formValues.status as any,
      }).unwrap();
      enqueueSnackbar('Assignment updated successfully', { variant: 'success' });
      setEditRecord(null);
    } catch (err: any) {
      enqueueSnackbar(err?.data?.message || 'Update failed', { variant: 'error' });
    }
  };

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

  const getAssetId = (row: Record<string, unknown>) => {
    return row['computerId'] || row['printerId'] || row['networkDeviceId'] || row['upsDeviceId'] || row['cctvDeviceId'] || row['otherComponentId'] || '';
  };

  const downloadFile = async (url: string, filename: string) => {
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to download report');
      const blob = await res.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch (error) {
      enqueueSnackbar('Error downloading report', { variant: 'error' });
    }
  };

  const handleExcelExport = () => {
    const params = new URLSearchParams({
      assetType: selectedType,
      ...(statusFilter ? { status: statusFilter } : {}),
    });
    downloadFile(`http://localhost:5000/api/reports/assets?${params}`, 'asset_report.xlsx');
  };

  const handleIssueReportExport = () => {
    downloadFile('http://localhost:5000/api/reports/issues', 'issue_report.xlsx');
  };

  const handleEmployeeReportExport = () => {
    downloadFile('http://localhost:5000/api/reports/employees', 'employee_report.xlsx');
  };

  const handleWarrantyReport = () => {
    downloadFile('http://localhost:5000/api/reports/warranty', 'warranty_report.xlsx');
  };

  const handleDisposedReport = () => {
    downloadFile('http://localhost:5000/api/reports/disposed', 'disposed_report.xlsx');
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
          <Button variant="contained" startIcon={<FileDownload />} onClick={() => downloadFile('http://localhost:5000/api/reports/stock', 'stock_report.xlsx')} size="small" sx={{ backgroundColor: '#0056B3', color: '#FFFFFF', '&:hover': { backgroundColor: '#003087' } }}>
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
            InputLabelProps={{ shrink: true }}
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="ISSUED">Issued</MenuItem>
            <MenuItem value="RETURNED">Returned</MenuItem>
            <MenuItem value="TRANSFERRED">Transferred</MenuItem>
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
                <TableCell align="center" sx={{ width: 120 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={11} sx={{ textAlign: 'center', py: 4 }}>Loading...</TableCell></TableRow>
              ) : records.length === 0 ? (
                <TableRow><TableCell colSpan={11} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No records found for selected filter</TableCell></TableRow>
              ) : (
                records.map((row, idx) => {
                  const r = row as unknown as Record<string, unknown>;
                  const emp = r['employee'] as { name?: string; employeeId?: string } | undefined;
                  const locVal = r['location'];
                  const locName = typeof locVal === 'string'
                    ? ({
                        PLANT_AREA: 'Plant Area',
                        ADMIN_BUILDING: 'Admin Building',
                        SERVICE_BUILDING: 'Service Building',
                        TOWNSHIP: 'Township',
                      } as Record<string, string>)[locVal] || locVal
                    : (locVal as { name?: string })?.name || '-';
                  return (
                    <TableRow key={String(r['id'])}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 500 }}>{emp?.name || '-'}</TableCell>
                      <TableCell>{emp?.employeeId || '-'}</TableCell>
                      <TableCell><Chip label={String(r['assetType'])} size="small" variant="outlined" /></TableCell>
                      <TableCell>{getAssetSerial(r)}</TableCell>
                      <TableCell>{getAssetNumber(r)}</TableCell>
                      <TableCell>{locName}</TableCell>
                      <TableCell>{r['issueDate'] ? new Date(String(r['issueDate'])).toLocaleDateString('en-IN') : '-'}</TableCell>
                      <TableCell>{r['returnDate'] ? new Date(String(r['returnDate'])).toLocaleDateString('en-IN') : '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={String(r['status'])}
                          size="small"
                          sx={{
                            backgroundColor: String(r['status']) === 'ISSUED' ? '#1976D2' : String(r['status']) === 'RETURNED' ? '#2196F3' : '#0056B3',
                            color: '#FFFFFF',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center" sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="View History">
                          <IconButton size="small" onClick={() => setHistoryDialog({ open: true, assetType: String(r['assetType']), assetId: String(getAssetId(r)) })}>
                            <HistoryIcon fontSize="small" color="primary" />
                          </IconButton>
                        </Tooltip>
                        <Button variant="outlined" size="small" onClick={() => handleEditClick(row as unknown as IssueRecord)} startIcon={<Edit />} sx={{ textTransform: 'none', minWidth: '60px', color: '#0056B3', borderColor: '#0056B3' }}>
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Edit Assignment Dialog */}
      <Dialog open={!!editRecord} onClose={() => setEditRecord(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#003087', color: '#FFFFFF', mb: 2 }}>Update Assignment Details</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            select
            fullWidth
            label="Location"
            value={formValues.location}
            onChange={(e) => setFormValues((p) => ({ ...p, location: e.target.value }))}
            sx={{ mt: 1 }}
          >
            {LOCATION_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Sub Location"
            value={formValues.subLocation}
            onChange={(e) => setFormValues((p) => ({ ...p, subLocation: e.target.value }))}
          />

          <TextField
            fullWidth
            label="Remarks"
            multiline
            rows={2}
            value={formValues.remarks}
            onChange={(e) => setFormValues((p) => ({ ...p, remarks: e.target.value }))}
          />

          <TextField
            fullWidth
            label="Issue Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={formValues.issueDate}
            onChange={(e) => setFormValues((p) => ({ ...p, issueDate: e.target.value }))}
          />

          <TextField
            fullWidth
            label="Return Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={formValues.returnDate}
            onChange={(e) => setFormValues((p) => ({ ...p, returnDate: e.target.value }))}
          />

          <TextField
            select
            fullWidth
            label="Status"
            value={formValues.status}
            onChange={(e) => setFormValues((p) => ({ ...p, status: e.target.value }))}
          >
            <MenuItem value="ISSUED">Issued</MenuItem>
            <MenuItem value="RETURNED">Returned</MenuItem>
            <MenuItem value="TRANSFERRED">Transferred</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditRecord(null)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleUpdateSubmit} disabled={isUpdating}>
            {isUpdating ? 'Updating...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <AssetHistoryDialog
        open={historyDialog.open}
        onClose={() => setHistoryDialog({ open: false, assetType: '', assetId: '' })}
        assetType={historyDialog.assetType}
        assetId={historyDialog.assetId}
      />
    </Box>
  );
}
