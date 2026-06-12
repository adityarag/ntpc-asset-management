import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, TextField, Button, MenuItem,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, Chip, Pagination, InputAdornment, Tooltip, Divider,
} from '@mui/material';
import { Edit, Delete, Search, FileUpload, FileDownload } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { useGetLocationsQuery } from '../../api/locationApi';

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
  fields: FieldDef[];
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
  const [subLocations, setSubLocations] = useState<{ id: string; name: string }[]>([]);
  const { enqueueSnackbar } = useSnackbar();
  const { data: locData } = useGetLocationsQuery();
  const locations = locData?.data || [];

  useEffect(() => {
    if (formValues['locationId']) {
      const loc = locations.find((l: { id: string; name: string; subLocations?: { id: string; name: string }[] }) => l.id === formValues['locationId']);
      setSubLocations(loc?.subLocations || []);
    } else {
      setSubLocations([]);
    }
  }, [formValues['locationId'], locations]);

  const handleChange = (key: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (key === 'locationId') setFormValues((prev) => ({ ...prev, subLocationId: '' }));
  };

  const handleSubmit = async () => {
    const requiredFields = fields.filter((f) => f.required);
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
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Operation failed', { variant: 'error' });
    }
  };

  const handleEdit = (row: Record<string, unknown>) => {
    setEditId(row['id'] as string);
    const vals: Record<string, unknown> = {};
    fields.forEach((f) => {
      const v = row[f.key];
      if (f.type === 'date' && v) vals[f.key] = new Date(v as string).toISOString().split('T')[0];
      else vals[f.key] = v || '';
    });
    vals['locationId'] = row['locationId'] || '';
    vals['subLocationId'] = row['subLocationId'] || '';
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

  const hasLocationField = fields.some((f) => f.key === 'locationId');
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
          {fields.map((field) => (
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
              <TextField select fullWidth size="small" value={(formValues['locationId'] as string) || ''} onChange={(e) => handleChange('locationId', e.target.value)} SelectProps={{ native: true }}>
                <option value="">-- Choose Location --</option>
                {locations.map((l: { id: string; name: string }) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </TextField>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#424242', textAlign: 'right', pr: 1 }}>SUB-LOCATION :</Typography>
              <TextField select fullWidth size="small" value={(formValues['subLocationId'] as string) || ''} onChange={(e) => handleChange('subLocationId', e.target.value)} SelectProps={{ native: true }}>
                <option value="">-- Choose Sub-Location --</option>
                {subLocations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </TextField>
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
                          String((row['location'] as { name?: string })?.name || '-')
                        ) : (
                          String(row[col.key] || '-')
                        )}
                      </TableCell>
                    ))}
                    <TableCell align="center">
                      {extraActions?.(row)}
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(row)}>
                          <Edit fontSize="small" sx={{ color: '#1565C0' }} />
                        </IconButton>
                      </Tooltip>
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
