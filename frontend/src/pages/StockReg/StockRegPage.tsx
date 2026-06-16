import { useState } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert, Chip, Pagination, InputAdornment,
} from '@mui/material';
import { Edit, Delete, Search, FileDownload } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import {
  useGetStockEntriesQuery, useCreateStockEntryMutation,
  useUpdateStockEntryMutation, useDeleteStockEntryMutation,
  type StockEntry,
} from '../../api/stockApi';

const EMPTY: Partial<StockEntry> = {
  description: '', vendorName: '', quantity: 1, rate: 0, amount: 0, totalAmount: 0,
  billNumber: '', billDate: '', remarks: '',
};

export default function StockRegPage() {
  const [form, setForm] = useState<Partial<StockEntry>>(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{ id: string; name: string } | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const { data, isLoading, refetch } = useGetStockEntriesQuery({ search, page, limit: 50 });
  const [createEntry] = useCreateStockEntryMutation();
  const [updateEntry] = useUpdateStockEntryMutation();
  const [deleteEntry] = useDeleteStockEntryMutation();

  const entries = data?.data || [];
  const total = data?.meta?.total || 0;
  const totalPages = Math.ceil(total / 50);

  const handleChange = (key: keyof StockEntry, value: string | number) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      // User request: Total Amount = Rate + Amount
      if (key === 'rate' || key === 'amount') {
        const rate = key === 'rate' ? Number(value) : Number(prev.rate) || 0;
        const amt = key === 'amount' ? Number(value) : Number(prev.amount) || 0;
        updated.totalAmount = rate + amt;
      }
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!form.description) { enqueueSnackbar('Description is required', { variant: 'warning' }); return; }
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity) || 1,
        rate: Number(form.rate) || 0,
        amount: Number(form.amount) || 0,
        totalAmount: Number(form.totalAmount) || 0,
        billDate: form.billDate || null,
      };
      if (editId) {
        await updateEntry({ id: editId, ...payload } as never).unwrap();
        enqueueSnackbar('Stock entry updated!', { variant: 'success' });
      } else {
        await createEntry(payload as never).unwrap();
        enqueueSnackbar('Stock entry added!', { variant: 'success' });
      }
      setForm(EMPTY); setEditId(null); refetch();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Operation failed', { variant: 'error' });
    }
  };

  const handleEdit = (row: StockEntry) => {
    setEditId(row.id);
    setForm({
      description: row.description, vendorName: row.vendorName || '',
      quantity: row.quantity, rate: row.rate, amount: row.amount, totalAmount: row.totalAmount,
      billNumber: row.billNumber || '', billDate: row.billDate ? new Date(row.billDate).toISOString().split('T')[0] : '',
      remarks: row.remarks || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!deleteDialog) return;
    try {
      await deleteEntry(deleteDialog.id).unwrap();
      enqueueSnackbar('Entry deleted', { variant: 'success' }); refetch();
    } catch { enqueueSnackbar('Delete failed', { variant: 'error' }); }
    finally { setDeleteDialog(null); }
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('ntpc_token');
      const res = await fetch('http://localhost:5000/api/stock/export', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stock_register.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) { enqueueSnackbar('Export failed', { variant: 'error' }); }
  };

  const fields = [
    { key: 'description', label: 'DESCRIPTION', required: true },
    { key: 'vendorName', label: 'VENDOR NAME' },
    { key: 'quantity', label: 'QUANTITY', type: 'number' },
    { key: 'rate', label: 'RATE (₹)', type: 'number' },
    { key: 'amount', label: 'AMOUNT (₹)', type: 'number' },
    { key: 'totalAmount', label: 'TOTAL AMOUNT (₹)', type: 'number' },
    { key: 'billNumber', label: 'BILL NUMBER' },
    { key: 'billDate', label: 'BILL DATE', type: 'date' },
    { key: 'remarks', label: 'REMARKS' },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Stock Register Page...</Typography>
        <Button
          variant="outlined" startIcon={<FileDownload />} size="small"
          onClick={handleExport}
        >
          Export Excel
        </Button>
      </Box>

      {/* ── Form ── */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 200px) 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center', maxWidth: 660 }}>
          {fields.map((f) => (
            <>
              <Typography key={`l-${f.key}`} variant="body2" sx={{ fontWeight: 600, color: '#424242', textAlign: 'right', pr: 1 }}>
                {f.label}{f.required ? ' *' : ' :'}
              </Typography>
              <TextField
                key={`f-${f.key}`}
                fullWidth size="small"
                type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                value={String(form[f.key as keyof StockEntry] ?? '')}
                onChange={(e) => handleChange(f.key as keyof StockEntry, f.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
                InputLabelProps={f.type === 'date' ? { shrink: true } : undefined}
                inputProps={f.type === 'number' ? { min: 0, step: f.key === 'quantity' ? 1 : 0.01 } : undefined}
              />
            </>
          ))}
        </Box>
        <Box sx={{ mt: 2.5, display: 'flex', gap: 2, ml: '200px' }}>
          <Button variant="contained" color="secondary" onClick={handleSubmit} sx={{ px: 4 }}>
            {editId ? 'UPDATE' : 'SUBMIT'}
          </Button>
          {editId && (
            <Button variant="outlined" onClick={() => { setForm(EMPTY); setEditId(null); }}>CANCEL</Button>
          )}
        </Box>
      </Paper>

      {/* ── Table ── */}
      <Paper elevation={2}>
        <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E0E0E0' }}>
          <Chip label={`Total: ${total} entries`} color="primary" size="small" />
          <TextField
            size="small" placeholder="Search..." value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
            sx={{ width: 240 }}
            InputProps={{ endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => { setSearch(searchInput); setPage(1); }}><Search fontSize="small" /></IconButton></InputAdornment> }}
          />
        </Box>
        <TableContainer sx={{ maxHeight: 500 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 55 }}>S.No</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Vendor</TableCell>
                <TableCell sx={{ width: 80 }}>Qty</TableCell>
                <TableCell sx={{ width: 100 }}>Rate (₹)</TableCell>
                <TableCell sx={{ width: 120 }}>Total (₹)</TableCell>
                <TableCell>Bill No.</TableCell>
                <TableCell>Bill Date</TableCell>
                <TableCell>Remarks</TableCell>
                <TableCell align="center" sx={{ width: 90 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>Loading...</TableCell></TableRow>
              ) : entries.length === 0 ? (
                <TableRow><TableCell colSpan={10} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No stock entries found</TableCell></TableRow>
              ) : (
                entries.map((row, idx) => (
                  <TableRow key={row.id}>
                    <TableCell>{(page - 1) * 50 + idx + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{row.description}</TableCell>
                    <TableCell>{row.vendorName || '-'}</TableCell>
                    <TableCell>{row.quantity}</TableCell>
                    <TableCell>{Number(row.rate).toLocaleString('en-IN')}</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#1565C0' }}>₹{Number(row.totalAmount).toLocaleString('en-IN')}</TableCell>
                    <TableCell>{row.billNumber || '-'}</TableCell>
                    <TableCell>{row.billDate ? new Date(row.billDate).toLocaleDateString('en-IN') : '-'}</TableCell>
                    <TableCell>{row.remarks || '-'}</TableCell>
                    <TableCell align="center">
                      <IconButton size="small" onClick={() => handleEdit(row)}><Edit fontSize="small" sx={{ color: '#1565C0' }} /></IconButton>
                      <IconButton size="small" onClick={() => setDeleteDialog({ id: row.id, name: row.description })}><Delete fontSize="small" sx={{ color: '#C62828' }} /></IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" size="small" />
          </Box>
        )}
      </Paper>

      <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent sx={{ pt: 2 }}><Alert severity="warning">Delete <strong>"{deleteDialog?.name}"</strong>? This cannot be undone.</Alert></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
