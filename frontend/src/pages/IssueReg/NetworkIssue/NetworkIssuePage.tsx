// Network Issue Page — same pattern as Printer
import { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Tab, Tabs, Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Chip, Autocomplete } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useGetEmployeesQuery } from '../../../api/employeeApi';
import { useGetNetworkDevicesQuery } from '../../../api/networkApi';
import { useGetIssuesQuery, useIssueAssetMutation, useReturnAssetMutation } from '../../../api/issueApi';

export default function NetworkIssuePage() {
  const [tab, setTab] = useState(0); const [form, setForm] = useState<Record<string, string>>({}); const [returnForm, setReturnForm] = useState<Record<string, string>>({});
  const { enqueueSnackbar } = useSnackbar();
  const { data: empData } = useGetEmployeesQuery({ limit: 500 });
  const { data: netData, refetch: refetchN } = useGetNetworkDevicesQuery({ status: 'AVAILABLE', limit: 500 });
  const { data: issueData, refetch: refetchI } = useGetIssuesQuery({ assetType: 'NETWORK', status: 'ISSUED', limit: 50 });
    const [issueAsset] = useIssueAssetMutation(); const [returnAsset] = useReturnAssetMutation();
  const employees = empData?.data || []; const devices = netData?.data || []; const issues = issueData?.data || [];     return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>Network Equipment Issue Page</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: '1px solid #E0E0E0' }}>
        <Tab label="Issue Device" /><Tab label="Return Device" /><Tab label="History" />
      </Tabs>
      {tab === 0 && <Paper elevation={2} sx={{ p: 3, maxWidth: 700 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>USER NAME :</Typography>
          <Autocomplete options={employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` }))} getOptionLabel={(opt) => opt.label} value={employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` })).find(o => o.value === form['employeeId']) || null} onChange={(_, newValue) => setForm((p) => ({ ...p, employeeId: newValue?.value || '' }))} renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select Employee --" />} fullWidth />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>NETWORK DEVICE :</Typography>
          <Autocomplete options={devices.map((d) => ({ value: d.id, label: `${d.componentType} — ${d.serialNumber}` }))} getOptionLabel={(opt) => opt.label} value={devices.map((d) => ({ value: d.id, label: `${d.componentType} — ${d.serialNumber}` })).find(o => o.value === form['assetId']) || null} onChange={(_, newValue) => setForm((p) => ({ ...p, assetId: newValue?.value || '' }))} renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select Device --" />} fullWidth />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>ISSUE DATE :</Typography>
          <TextField fullWidth size="small" type="date" value={form['issueDate'] || ''} onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>LOCATION :</Typography>
          <TextField select fullWidth size="small" value={form['location'] || ''} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} SelectProps={{ native: true }}><option value="">-- Choose Location --</option>{[{value:'PLANT_AREA',label:'Plant Area'},{value:'ADMIN_BUILDING',label:'Admin Building'},{value:'SERVICE_BUILDING',label:'Service Building'},{value:'TOWNSHIP',label:'Township'}].map(l => <option key={l.value} value={l.value}>{l.label}</option>)}</TextField>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SUB-LOCATION :</Typography>
          <TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form["subLocation"] || ""} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>REMARKS :</Typography>
          <TextField fullWidth size="small" value={form['remarks'] || ''} onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))} />
        </Box>
        <Box sx={{ mt: 2.5, ml: '180px' }}><Button variant="contained" color="secondary" onClick={async () => { if (!form['employeeId'] || !form['assetId']) { enqueueSnackbar('Employee and device required', { variant: 'warning' }); return; } try { await issueAsset({ employeeId: form['employeeId'], assetType: 'NETWORK', assetId: form['assetId'], issueDate: form['issueDate'], location: form['location'], subLocation: form['subLocation'], remarks: form['remarks'] }).unwrap(); enqueueSnackbar('Device issued!', { variant: 'success' }); setForm({}); refetchN(); refetchI(); } catch (err: unknown) { enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Failed', { variant: 'error' }); } }} sx={{ px: 4 }}>ISSUE ASSET</Button></Box>
      </Paper>}
      {tab === 1 && <Paper elevation={2} sx={{ p: 3, maxWidth: 600 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SELECT ISSUED DEVICE :</Typography>
          <Autocomplete options={issues.map((i) => { const nd = i.networkDevice as { serialNumber?: string } | undefined; const emp = i.employee as { name?: string } | undefined; return { value: i.id, label: `${emp?.name} — ${nd?.serialNumber}` }; })} getOptionLabel={(opt) => opt.label} value={issues.map((i) => { const nd = i.networkDevice as { serialNumber?: string } | undefined; const emp = i.employee as { name?: string } | undefined; return { value: i.id, label: `${emp?.name} — ${nd?.serialNumber}` }; }).find(o => o.value === returnForm['assignmentId']) || null} onChange={(_, newValue) => setReturnForm((p) => ({ ...p, assignmentId: newValue?.value || '' }))} renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select --" />} fullWidth />
          <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>RETURN DATE :</Typography>
          <TextField fullWidth size="small" type="date" value={returnForm['returnDate'] || ''} onChange={(e) => setReturnForm((p) => ({ ...p, returnDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
        </Box>
        <Box sx={{ mt: 2.5, ml: '180px' }}><Button variant="contained" color="secondary" onClick={async () => { try { await returnAsset({ assignmentId: returnForm['assignmentId'], returnDate: returnForm['returnDate'] }).unwrap(); enqueueSnackbar('Device returned!', { variant: 'success' }); setReturnForm({}); refetchN(); refetchI(); } catch (err: unknown) { enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Return failed', { variant: 'error' }); } }} sx={{ px: 4 }}>RETURN ASSET</Button></Box>
      </Paper>}
      {tab === 2 && <Paper elevation={2}><TableContainer><Table size="small" stickyHeader><TableHead><TableRow><TableCell>S.No</TableCell><TableCell>Employee</TableCell><TableCell>Serial No.</TableCell><TableCell>Issue Date</TableCell><TableCell>Status</TableCell></TableRow></TableHead><TableBody>{issues.length === 0 ? <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>No records</TableCell></TableRow> : issues.map((r, i) => { const nd = r.networkDevice as { serialNumber?: string } | undefined; const emp = r.employee as { name?: string } | undefined; return <TableRow key={r.id}><TableCell>{i + 1}</TableCell><TableCell>{emp?.name}</TableCell><TableCell>{nd?.serialNumber}</TableCell><TableCell>{r.issueDate ? new Date(r.issueDate).toLocaleDateString('en-IN') : '-'}</TableCell><TableCell><Chip label={r.status} size="small" color={r.status === 'ISSUED' ? 'warning' : 'success'} /></TableCell></TableRow>; })}</TableBody></Table></TableContainer></Paper>}
    </Box>
  );
}
