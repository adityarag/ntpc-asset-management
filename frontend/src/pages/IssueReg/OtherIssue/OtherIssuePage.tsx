import { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Tab, Tabs, Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Chip } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useGetEmployeesQuery } from '../../../api/employeeApi';
import { useGetOtherComponentsQuery } from '../../../api/otherApi';
import { useGetIssuesQuery, useIssueAssetMutation, useReturnAssetMutation } from '../../../api/issueApi';
import { useGetLocationsQuery } from '../../../api/locationApi';

export default function OtherIssuePage() {
  const [tab, setTab] = useState(0); const [form, setForm] = useState<Record<string, string>>({}); const [returnForm, setReturnForm] = useState<Record<string, string>>({});
  const { enqueueSnackbar } = useSnackbar();
  const { data: empData } = useGetEmployeesQuery({ limit: 500 });
  const { data: devData, refetch: refetchD } = useGetOtherComponentsQuery({ status: 'AVAILABLE', limit: 500 });
  const { data: issueData, refetch: refetchI } = useGetIssuesQuery({ assetType: 'OTHER', status: 'ISSUED', limit: 50 });
  const { data: locData } = useGetLocationsQuery();
  const [issueAsset] = useIssueAssetMutation(); const [returnAsset] = useReturnAssetMutation();
  const employees = empData?.data || []; const devices = devData?.data || []; const issues = issueData?.data || []; const locations = locData?.data || [];
  const selectedLoc = locations.find((l) => l.id === form['locationId']);
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>Other Components Issue Page</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: '1px solid #E0E0E0' }}>
        <Tab label="Issue Component" /><Tab label="Return Component" /><Tab label="History" />
      </Tabs>
      {tab === 0 && <Paper elevation={2} sx={{ p: 3, maxWidth: 700 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>USER NAME :</Typography>
          <TextField select fullWidth size="small" value={form['employeeId'] || ''} onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))} SelectProps={{ native: true }}><option value="">-- Select Employee --</option>{employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.employeeId})</option>)}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>COMPONENT :</Typography>
          <TextField select fullWidth size="small" value={form['assetId'] || ''} onChange={(e) => setForm((p) => ({ ...p, assetId: e.target.value }))} SelectProps={{ native: true }}><option value="">-- Select Component --</option>{devices.map((d) => <option key={d.id} value={d.id}>{d.itemName} — {d.serialNumber}</option>)}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>ISSUE DATE :</Typography>
          <TextField fullWidth size="small" type="date" value={form['issueDate'] || ''} onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>LOCATION :</Typography>
          <TextField select fullWidth size="small" value={form['locationId'] || ''} onChange={(e) => setForm((p) => ({ ...p, locationId: e.target.value, subLocationId: '' }))} SelectProps={{ native: true }}><option value="">-- Choose Location --</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SUB-LOCATION :</Typography>
          <TextField select fullWidth size="small" value={form['subLocationId'] || ''} onChange={(e) => setForm((p) => ({ ...p, subLocationId: e.target.value }))} SelectProps={{ native: true }}><option value="">-- Choose Sub-Location --</option>{(selectedLoc?.subLocations || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>REMARKS :</Typography>
          <TextField fullWidth size="small" value={form['remarks'] || ''} onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))} />
        </Box>
        <Box sx={{ mt: 2.5, ml: '180px' }}><Button variant="contained" color="secondary" onClick={async () => { if (!form['employeeId'] || !form['assetId']) { enqueueSnackbar('Required fields missing', { variant: 'warning' }); return; } try { await issueAsset({ employeeId: form['employeeId'], assetType: 'OTHER', assetId: form['assetId'], issueDate: form['issueDate'], locationId: form['locationId'], subLocationId: form['subLocationId'], remarks: form['remarks'] }).unwrap(); enqueueSnackbar('Component issued!', { variant: 'success' }); setForm({}); refetchD(); refetchI(); } catch (err: unknown) { enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Failed', { variant: 'error' }); } }} sx={{ px: 4 }}>ISSUE ASSET</Button></Box>
      </Paper>}
      {tab === 1 && <Paper elevation={2} sx={{ p: 3, maxWidth: 600 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SELECT ISSUED ITEM :</Typography>
          <TextField select fullWidth size="small" value={returnForm['assignmentId'] || ''} onChange={(e) => setReturnForm((p) => ({ ...p, assignmentId: e.target.value }))} SelectProps={{ native: true }}><option value="">-- Select --</option>{issues.map((i) => { const d = i.otherComponent as { serialNumber?: string; itemName?: string } | undefined; const emp = i.employee as { name?: string } | undefined; return <option key={i.id} value={i.id}>{emp?.name} — {d?.itemName} ({d?.serialNumber})</option>; })}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>RETURN DATE :</Typography>
          <TextField fullWidth size="small" type="date" value={returnForm['returnDate'] || ''} onChange={(e) => setReturnForm((p) => ({ ...p, returnDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
        </Box>
        <Box sx={{ mt: 2.5, ml: '180px' }}><Button variant="contained" color="secondary" onClick={async () => { try { await returnAsset({ assignmentId: returnForm['assignmentId'], returnDate: returnForm['returnDate'] }).unwrap(); enqueueSnackbar('Component returned!', { variant: 'success' }); setReturnForm({}); refetchD(); refetchI(); } catch (err: unknown) { enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Return failed', { variant: 'error' }); } }} sx={{ px: 4 }}>RETURN ASSET</Button></Box>
      </Paper>}
      {tab === 2 && <Paper elevation={2}><TableContainer><Table size="small" stickyHeader><TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Employee</TableCell><TableCell>Item</TableCell><TableCell>Serial No.</TableCell><TableCell>Issue Date</TableCell><TableCell>Status</TableCell></TableRow></TableHead><TableBody>{issues.length === 0 ? <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>No records</TableCell></TableRow> : issues.map((r, i) => { const d = r.otherComponent as { serialNumber?: string; itemName?: string } | undefined; const emp = r.employee as { name?: string } | undefined; return <TableRow key={r.id}><TableCell>{i + 1}</TableCell><TableCell>{emp?.name}</TableCell><TableCell>{d?.itemName}</TableCell><TableCell>{d?.serialNumber}</TableCell><TableCell>{r.issueDate ? new Date(r.issueDate).toLocaleDateString('en-IN') : '-'}</TableCell><TableCell><Chip label={r.status} size="small" color={r.status === 'ISSUED' ? 'warning' : 'success'} /></TableCell></TableRow>; })}</TableBody></Table></TableContainer></Paper>}
    </Box>
  );
}
