import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, Chip, Pagination, InputAdornment, Tooltip, Divider,
} from '@mui/material';
import { Edit, Delete, Search, FileUpload, FileDownload } from '@mui/icons-material';
import { useSnackbar } from 'notistack';

const LOCATION_OPTIONS = [
  { value: 'PLANT_AREA', label: 'Plant Area' },
  { value: 'ADMIN_BUILDING', label: 'Admin Building' },
  { value: 'SERVICE_BUILDING', label: 'Service Building' },
  { value: 'TOWNSHIP', label: 'Township' },
];

export interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'date' | 'email';
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  width?: number;
}

interface AssetMasterFormProps {
  title: string;
  fields: FieldDef[] | ((values: Record<string, unknown>) => FieldDef[]);
  tableColumns: { key: string; label: string; width?: number }[];
  data: Record<string, unknown>[];
  total: number;
  isLoading: boolean;
  page: number;
  onPageChange: (page: number) => void;
  onSearch: (q: string) => void;
  onCreate: (values: Record<string, unknown>) => Promise<void>;
  onUpdate: (id: string, values: Record<string, unknown>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onImport?: (file: File) => void;
  onExport?: () => void;
  extraActions?: (row: Record<string, unknown>) => React.ReactNode;
}

export default function AssetMasterForm({
  title, fields, tableColumns, data, total, isLoading,
  page, onPageChange, onSearch, onCreate, onUpdate, onDelete,
  onImport, onExport, extraActions,
}: AssetMasterFormProps) {
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [editId, setEditId] = useState<string | null>(null);
  const [searchQ, setSearchQ] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{ id: string; name: string } | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const resolvedFields = typeof fields === 'function' ? fields(formValues) : fields;

  const handleChange = (key: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    const requiredFields = resolvedFields.filter((f) => f.required);
    for (const f of requiredFields) {
      if (!formValues[f.key]) {
        enqueueSnackbar(`${f.label} is required`, { variant: 'warning' });
        return;
      }
    }
    try {
      if (editId) {
        await onUpdate(editId, formValues);
        enqueueSnackbar('Record updated successfully', { variant: 'success' });
      } else {
        await onCreate(formValues);
        enqueueSnackbar('Record created successfully', { variant: 'success' });
      }
      setFormValues({});
      setEditId(null);
    } catch (err: unknown) {
      const errorObj = err as { data?: { message?: string; errors?: { field: string; message: string }[] } };
      if (errorObj?.data?.errors && Array.isArray(errorObj.data.errors)) {
        const errorDetails = errorObj.data.errors.map((e) => `${e.field}: ${e.message}`).join(', ');
        enqueueSnackbar(`Validation failed - ${errorDetails}`, { variant: 'error' });
      } else {
        enqueueSnackbar(errorObj?.data?.message || 'Operation failed', { variant: 'error' });
      }
    }
  };

  const handleEdit = (row: Record<string, unknown>) => {
    setEditId(row['id'] as string);
    const vals: Record<string, unknown> = {};
    const rowFields = typeof fields === 'function' ? fields(row) : fields;
    rowFields.forEach((f) => {
      const v = row[f.key];
      if (f.type === 'date' && v) vals[f.key] = new Date(v as string).toISOString().split('T')[0];
      else vals[f.key] = v || '';
    });
    vals['location'] = row['location'] || '';
    vals['subLocation'] = row['subLocation'] || '';
    setFormValues(vals);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!deleteDialog) return;
    try {
      await onDelete(deleteDialog.id);
      enqueueSnackbar('Record deleted', { variant: 'success' });
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Delete failed', { variant: 'error' });
    } finally {
      setDeleteDialog(null);
    }
  };

  const hasLocationField = resolvedFields.some((f) => f.key === 'location');
  const totalPages = Math.ceil(total / 50);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>{title}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {onExport && (
            <Button variant="outlined" startIcon={<FileDownload />} onClick={onExport} size="small">
              Export Excel
            </Button>
          )}
        </Box>
      </Box>

      {/* ─── Form ─── */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, border: '1px solid #E0E0E0' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(160px, 220px) 1fr',
            rowGap: 1.5,
            columnGap: 2,
            alignItems: 'center',
            maxWidth: 680,
          }}
        >
          {resolvedFields.map((field) => (
            <>
              <Typography key={`label-${field.key}`} variant="body2" sx={{ fontWeight: 600, color: '#424242', textAlign: 'right', pr: 1 }}>
                {field.label} {field.required && ':'}
              </Typography>
              <Box key={`field-${field.key}`}>
                {field.type === 'select' ? (
                  <TextField
                    select fullWidth size="small"
                    value={(formValues[field.key] as string) || ''}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    SelectProps={{ native: true }}
                  >
                    <option value="">-- Select --</option>
                    {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </TextField>
                ) : (
                  <TextField
                    fullWidth size="small"
                    type={field.type === 'date' ? 'date' : 'text'}
                    value={(formValues[field.key] as string) || ''}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    InputLabelProps={field.type === 'date' ? { shrink: true } : undefined}
                  />
                )}
              </Box>
            </>
          ))}

          {/* Location field */}
          {hasLocationField && (
            <>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#424242', textAlign: 'right', pr: 1 }}>LOCATION :</Typography>
              <TextField select fullWidth size="small" value={(formValues['location'] as string) || ''} onChange={(e) => handleChange('location', e.target.value)} SelectProps={{ native: true }}>
                <option value="">-- Choose Location --</option>
                {LOCATION_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </TextField>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#424242', textAlign: 'right', pr: 1 }}>SUB-LOCATION :</Typography>
              <TextField fullWidth size="small" placeholder="Enter sub-location" value={(formValues['subLocation'] as string) || ''} onChange={(e) => handleChange('subLocation', e.target.value)} />
            </>
          )}
        </Box>

        <Box sx={{ mt: 2.5, display: 'flex', gap: 2, ml: '220px' }}>
          <Button variant="contained" color="secondary" onClick={handleSubmit} sx={{ px: 4 }}>
            {editId ? 'UPDATE' : 'SUBMIT'}
          </Button>
          {editId && (
            <Button variant="outlined" onClick={() => { setEditId(null); setFormValues({}); }}>
              CANCEL
            </Button>
          )}
        </Box>
      </Paper>

      {/* ─── Import Row ─── */}
      {onImport && (
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <Button variant="outlined" component="label" startIcon={<FileUpload />} size="small">
            Import Excel
            <input hidden type="file" accept=".xlsx,.xls" onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
          </Button>
          <Button variant="text" size="small" sx={{ color: '#1565C0', textDecoration: 'underline' }}>
            Download Format
          </Button>
        </Box>
      )}

      {/* ─── Search + Table ─── */}
      <Paper elevation={2}>
        <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid #E0E0E0' }}>
          <TextField
            size="small"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch(searchQ)}
            placeholder="Search..."
            sx={{ width: 250 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => onSearch(searchQ)}>
                    <Search fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <TableContainer sx={{ maxHeight: 500 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 50 }}>S.No</TableCell>
                {tableColumns.map((col) => (
                  <TableCell key={col.key} sx={{ width: col.width }}>{col.label}</TableCell>
                ))}
                <TableCell align="center" sx={{ width: 100 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={tableColumns.length + 2} sx={{ textAlign: 'center', py: 4 }}>Loading...</TableCell></TableRow>
              ) : data.length === 0 ? (
                <TableRow><TableCell colSpan={tableColumns.length + 2} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No records found</TableCell></TableRow>
              ) : (
                data.map((row, idx) => (
                  <TableRow key={row['id'] as string}>
                    <TableCell>{(page - 1) * 50 + idx + 1}</TableCell>
                    {tableColumns.map((col) => (
                      <TableCell key={col.key}>
                        {col.key === 'status' ? (
                          <Chip
                            label={String(row[col.key] || '')}
                            size="small"
                            color={row[col.key] === 'AVAILABLE' ? 'success' : row[col.key] === 'ISSUED' ? 'warning' : 'error'}
                          />
                        ) : col.key === 'location' ? (
                          (() => {
                            const val = row['location'];
                            if (typeof val === 'string') {
                              return LOCATION_OPTIONS.find((opt) => opt.value === val)?.label || val;
                            }
                            return (val as { name?: string })?.name || '-';
                          })()
                        ) : (
                          String(row[col.key] || '-')
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="center">
                      {extraActions?.(row)}
                      <Button variant="outlined" size="small" onClick={() => handleEdit(row)} startIcon={<Edit />} sx={{ textTransform: 'none', minWidth: '60px', color: '#1565C0', borderColor: '#1565C0' }}>
                        Edit
                      </Button>
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => setDeleteDialog({ id: row['id'] as string, name: String(row['serialNumber'] || row['name'] || row['employeeId'] || 'this record') })}>
                          <Delete fontSize="small" sx={{ color: '#C62828' }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination count={totalPages} page={page} onChange={(_, p) => onPageChange(p)} color="primary" size="small" />
          </Box>
        )}
      </Paper>

      {/* Delete Dialog */}
      <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Alert severity="warning">Are you sure you want to delete <strong>"{deleteDialog?.name}"</strong>?</Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
