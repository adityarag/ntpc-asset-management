import { useState } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert, Chip, Collapse, List, ListItem,
  ListItemText, Divider,
} from '@mui/material';
import { Add, Edit, Delete, ExpandMore, ExpandLess, AddCircle } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import {
  useGetLocationsQuery, useCreateLocationMutation, useUpdateLocationMutation, useDeleteLocationMutation,
  useCreateSubLocationMutation, useUpdateSubLocationMutation, useDeleteSubLocationMutation,
  type Location, type SubLocation,
} from '../../../api/locationApi';

export default function LocationMasterPage() {
  const { data, isLoading, refetch } = useGetLocationsQuery();
  const [createLocation] = useCreateLocationMutation();
  const [updateLocation] = useUpdateLocationMutation();
  const [deleteLocation] = useDeleteLocationMutation();
  const [createSubLocation] = useCreateSubLocationMutation();
  const [updateSubLocation] = useUpdateSubLocationMutation();
  const [deleteSubLocation] = useDeleteSubLocationMutation();
  const { enqueueSnackbar } = useSnackbar();

  const [locName, setLocName] = useState('');
  const [locDesc, setLocDesc] = useState('');
  const [editLoc, setEditLoc] = useState<Location | null>(null);
  const [subName, setSubName] = useState('');
  const [subParent, setSubParent] = useState('');
  const [editSub, setEditSub] = useState<SubLocation | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ type: 'location' | 'sublocation'; id: string; name: string } | null>(null);

  const locations = data?.data || [];

  const handleSaveLocation = async () => {
    if (!locName.trim()) { enqueueSnackbar('Location name is required', { variant: 'warning' }); return; }
    try {
      if (editLoc) {
        await updateLocation({ id: editLoc.id, name: locName.trim(), description: locDesc }).unwrap();
        enqueueSnackbar('Location updated successfully', { variant: 'success' });
      } else {
        await createLocation({ name: locName.trim(), description: locDesc }).unwrap();
        enqueueSnackbar('Location created successfully', { variant: 'success' });
      }
      setLocName(''); setLocDesc(''); setEditLoc(null);
      refetch();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Error saving location', { variant: 'error' });
    }
  };

  const handleSaveSubLocation = async () => {
    if (!subName.trim() || !subParent) { enqueueSnackbar('Sub-location name and parent location are required', { variant: 'warning' }); return; }
    try {
      if (editSub) {
        await updateSubLocation({ id: editSub.id, name: subName.trim() }).unwrap();
        enqueueSnackbar('Sub-location updated', { variant: 'success' });
      } else {
        await createSubLocation({ locationId: subParent, name: subName.trim() }).unwrap();
        enqueueSnackbar('Sub-location created', { variant: 'success' });
      }
      setSubName(''); setSubParent(''); setEditSub(null);
      refetch();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Error saving sub-location', { variant: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog) return;
    try {
      if (deleteDialog.type === 'location') await deleteLocation(deleteDialog.id).unwrap();
      else await deleteSubLocation(deleteDialog.id).unwrap();
      enqueueSnackbar(`${deleteDialog.type === 'location' ? 'Location' : 'Sub-location'} deleted`, { variant: 'success' });
      refetch();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Delete failed', { variant: 'error' });
    } finally {
      setDeleteDialog(null);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
        Location Master Page...
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 3 }}>
        {/* Add Location Form */}
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, color: '#1565C0', fontWeight: 700, borderBottom: '2px solid #1565C0', pb: 1 }}>
            {editLoc ? '✏ Edit Location' : '+ Add Location'}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>LOCATION NAME *</Typography>
              <TextField fullWidth value={locName} onChange={(e) => setLocName(e.target.value)} placeholder="e.g. Dadri Unit 1" />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>DESCRIPTION</Typography>
              <TextField fullWidth value={locDesc} onChange={(e) => setLocDesc(e.target.value)} placeholder="Optional description" />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" color="secondary" onClick={handleSaveLocation} sx={{ flex: 1 }}>
                {editLoc ? 'UPDATE' : 'SUBMIT'}
              </Button>
              {editLoc && (
                <Button variant="outlined" onClick={() => { setEditLoc(null); setLocName(''); setLocDesc(''); }}>
                  CANCEL
                </Button>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Add Sub-Location Form */}
        <Paper elevation={2} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, color: '#1565C0', fontWeight: 700, borderBottom: '2px solid #1565C0', pb: 1 }}>
            {editSub ? '✏ Edit Sub-Location' : '+ Add Sub-Location'}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>PARENT LOCATION *</Typography>
              <TextField
                select fullWidth value={subParent} onChange={(e) => setSubParent(e.target.value)}
                SelectProps={{ native: true }}
              >
                <option value="">-- Choose Location --</option>
                {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </TextField>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>SUB-LOCATION NAME *</Typography>
              <TextField fullWidth value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="e.g. Ground Floor" />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" color="secondary" onClick={handleSaveSubLocation} sx={{ flex: 1 }}>
                {editSub ? 'UPDATE' : 'SUBMIT'}
              </Button>
              {editSub && (
                <Button variant="outlined" onClick={() => { setEditSub(null); setSubName(''); setSubParent(''); }}>
                  CANCEL
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* Locations Table with expandable sub-locations */}
      <Paper elevation={2}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E0E0E0' }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>All Locations</Typography>
          <Chip label={`${locations.length} locations`} color="primary" size="small" />
        </Box>
        {isLoading ? (
          <Box sx={{ p: 3, textAlign: 'center' }}><Typography>Loading...</Typography></Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 50 }}>S.No</TableCell>
                  <TableCell>Location Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Sub-locations</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {locations.map((loc, idx) => (
                  <>
                    <TableRow key={loc.id}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{loc.name}</TableCell>
                      <TableCell>{loc.description || '-'}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip label={`${loc.subLocations?.length || 0} sub-locs`} size="small" />
                          {(loc.subLocations?.length || 0) > 0 && (
                            <IconButton size="small" onClick={() => setExpanded(expanded === loc.id ? null : loc.id)}>
                              {expanded === loc.id ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                            </IconButton>
                          )}
                          <IconButton size="small" color="primary" onClick={() => setSubParent(loc.id)} title="Add sub-location">
                            <AddCircle fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => { setEditLoc(loc); setLocName(loc.name); setLocDesc(loc.description || ''); }}>
                          <Edit fontSize="small" sx={{ color: '#1565C0' }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => setDeleteDialog({ type: 'location', id: loc.id, name: loc.name })}>
                          <Delete fontSize="small" sx={{ color: '#C62828' }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                    {/* Sub-locations expandable */}
                    <TableRow key={`${loc.id}-sub`}>
                      <TableCell colSpan={5} sx={{ p: 0, border: 0 }}>
                        <Collapse in={expanded === loc.id}>
                          <Box sx={{ pl: 6, pr: 2, py: 1, backgroundColor: '#F8F9FA' }}>
                            <List dense disablePadding>
                              {loc.subLocations?.map((sub, si) => (
                                <ListItem
                                  key={sub.id}
                                  disablePadding
                                  sx={{ borderBottom: '1px solid #E0E0E0', py: 0.5 }}
                                  secondaryAction={
                                    <Box>
                                      <IconButton size="small" onClick={() => { setEditSub(sub); setSubName(sub.name); setSubParent(sub.locationId); }}>
                                        <Edit fontSize="small" sx={{ color: '#1565C0' }} />
                                      </IconButton>
                                      <IconButton size="small" onClick={() => setDeleteDialog({ type: 'sublocation', id: sub.id, name: sub.name })}>
                                        <Delete fontSize="small" sx={{ color: '#C62828' }} />
                                      </IconButton>
                                    </Box>
                                  }
                                >
                                  <ListItemText
                                    primary={`${si + 1}. ${sub.name}`}
                                    primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 500 }}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </>
                ))}
                {locations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>
                      No locations added yet. Use the form above to add locations.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Alert severity="warning" sx={{ mb: 1 }}>
            Are you sure you want to delete <strong>"{deleteDialog?.name}"</strong>?
          </Alert>
          <Typography variant="body2" color="text.secondary">
            This action cannot be undone. Assets assigned to this location will not be affected.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
