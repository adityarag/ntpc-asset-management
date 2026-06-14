import { useState } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, Tab, Tabs, MenuItem, Alert, Autocomplete
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useGetEmployeesQuery } from '../../../api/employeeApi';
import { useGetComputersQuery } from '../../../api/computerApi';
import { useGetIssuesQuery, useGetIssueHistoryQuery, useIssueAssetMutation, useReturnAssetMutation, useTransferAssetMutation } from '../../../api/issueApi';

export default function ComputerIssuePage() {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState<Record<string, string>>({});
  const [returnForm, setReturnForm] = useState<Record<string, string>>({});
  const [transferForm, setTransferForm] = useState<Record<string, string>>({});
  const [historyDialog, setHistoryDialog] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const { data: empData } = useGetEmployeesQuery({ limit: 500 });
  const { data: compData, refetch: refetchComp } = useGetComputersQuery({ status: 'AVAILABLE', limit: 500 });
  const { data: issueData, refetch: refetchIssue } = useGetIssuesQuery({ assetType: 'COMPUTER', status: 'ISSUED', limit: 50 });
    const { data: histData } = useGetIssueHistoryQuery(
    { assetType: 'COMPUTER', assetId: historyDialog! },
    { skip: !historyDialog }
  );

  const [issueAsset] = useIssueAssetMutation();
  const [returnAsset] = useReturnAssetMutation();
  const [transferAsset] = useTransferAssetMutation();

  const employees = empData?.data || [];
  const computers = compData?.data || [];
  const issues = issueData?.data || [];
  
    
  const handleIssue = async () => {
    if (!form['employeeId'] || !form['assetId']) { enqueueSnackbar('Employee and Computer are required', { variant: 'warning' }); return; }
    try {
      await issueAsset({ employeeId: form['employeeId'], assetType: 'COMPUTER', assetId: form['assetId'], issueDate: form['issueDate'], accessories: form['accessories'], location: form['location'], subLocation: form['subLocation'], remarks: form['remarks'] }).unwrap();
      enqueueSnackbar('Computer issued successfully!', { variant: 'success' });
      setForm({});
      refetchComp(); refetchIssue();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Issue failed', { variant: 'error' });
    }
  };

  const handleReturn = async () => {
    if (!returnForm['assignmentId']) { enqueueSnackbar('Select an assignment to return', { variant: 'warning' }); return; }
    try {
      await returnAsset({ assignmentId: returnForm['assignmentId'], returnDate: returnForm['returnDate'], remarks: returnForm['remarks'] }).unwrap();
      enqueueSnackbar('Computer returned successfully!', { variant: 'success' });
      setReturnForm({});
      refetchComp(); refetchIssue();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Return failed', { variant: 'error' });
    }
  };

  const handleTransfer = async () => {
    if (!transferForm['assignmentId'] || !transferForm['newEmployeeId']) { enqueueSnackbar('Select assignment and new employee', { variant: 'warning' }); return; }
    try {
      await transferAsset({ assignmentId: transferForm['assignmentId'], newEmployeeId: transferForm['newEmployeeId'], transferDate: transferForm['transferDate'], remarks: transferForm['remarks'] }).unwrap();
      enqueueSnackbar('Asset transferred successfully!', { variant: 'success' });
      setTransferForm({});
      refetchIssue();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Transfer failed', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>Computer Issue Page</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: '1px solid #E0E0E0' }}>
        <Tab label="Issue Computer" />
        <Tab label="Return Computer" />
        <Tab label="Transfer Computer" />
        <Tab label="Issue History" />
      </Tabs>

      {/* TAB 0: Issue */}
      {tab === 0 && (
        <Paper elevation={2} sx={{ p: 3, mb: 3, maxWidth: 700 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
            {[
              { key: 'employeeId', label: 'USER NAME', type: 'select' as const, options: employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` })) },
              { key: 'assetId', label: 'COMPUTER', type: 'select' as const, options: computers.map((c) => ({ value: c.id, label: `${c.cpuMake || ''} ${c.modelNumber || ''} — ${c.serialNumber}` })) },
              { key: 'issueDate', label: 'ISSUE DATE', type: 'date' as const },
              { key: 'accessories', label: 'ACCESSORIES' },
              { key: 'remarks', label: 'REMARKS' },
            ].map((field) => (
              <>
                <Typography key={`l-${field.key}`} variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>{field.label} :</Typography>
                {field.type === 'select' ? (
                  <Autocomplete
                    key={`f-${field.key}`}
                    options={field.options || []}
                    getOptionLabel={(opt) => opt.label}
                    value={field.options?.find(o => o.value === form[field.key]) || null}
                    onChange={(_, newValue) => setForm((p) => ({ ...p, [field.key]: newValue?.value || '' }))}
                    renderInput={(params) => <TextField {...params} size="small" placeholder={`-- Select --`} />}
                    fullWidth
                  />
                ) : (
                  <TextField key={`f-${field.key}`} fullWidth size="small" type={field.type === 'date' ? 'date' : 'text'} value={form[field.key] || ''} onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))} InputLabelProps={field.type === 'date' ? { shrink: true } : undefined} />
                )}
              </>
            ))}
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>LOCATION :</Typography>
            <TextField select fullWidth size="small" value={form['location'] || ''} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} SelectProps={{ native: true }}>
              <option value="">-- Choose Location --</option>
              {[{value:'PLANT_AREA',label:'Plant Area'},{value:'ADMIN_BUILDING',label:'Admin Building'},{value:'SERVICE_BUILDING',label:'Service Building'},{value:'TOWNSHIP',label:'Township'}].map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </TextField>
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SUB-LOCATION :</Typography>
            <TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form['subLocation'] || ''} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />
          </Box>
          <Box sx={{ mt: 2.5, ml: '180px' }}>
            <Button variant="contained" color="secondary" onClick={handleIssue} sx={{ px: 4 }}>ISSUE ASSET</Button>
          </Box>
        </Paper>
      )}

      {/* TAB 1: Return */}
      {tab === 1 && (
        <Paper elevation={2} sx={{ p: 3, maxWidth: 600 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SELECT ISSUED COMPUTER :</Typography>
            <Autocomplete
              options={issues.map((i) => {
                const comp = i.computer as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${comp?.serialNumber}` };
              })}
              getOptionLabel={(opt) => opt.label}
              value={issues.map((i) => {
                const comp = i.computer as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${comp?.serialNumber}` };
              }).find(o => o.value === returnForm['assignmentId']) || null}
              onChange={(_, newValue) => setReturnForm((p) => ({ ...p, assignmentId: newValue?.value || '' }))}
              renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select --" />}
              fullWidth
            />
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>RETURN DATE :</Typography>
            <TextField fullWidth size="small" type="date" value={returnForm['returnDate'] || ''} onChange={(e) => setReturnForm((p) => ({ ...p, returnDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>REMARKS :</Typography>
            <TextField fullWidth size="small" value={returnForm['remarks'] || ''} onChange={(e) => setReturnForm((p) => ({ ...p, remarks: e.target.value }))} />
          </Box>
          <Box sx={{ mt: 2.5, ml: '180px' }}>
            <Button variant="contained" color="secondary" onClick={handleReturn} sx={{ px: 4 }}>RETURN ASSET</Button>
          </Box>
        </Paper>
      )}

      {/* TAB 2: Transfer */}
      {tab === 2 && (
        <Paper elevation={2} sx={{ p: 3, maxWidth: 600 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>CURRENT ASSIGNMENT :</Typography>
            <Autocomplete
              options={issues.map((i) => {
                const comp = i.computer as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${comp?.serialNumber}` };
              })}
              getOptionLabel={(opt) => opt.label}
              value={issues.map((i) => {
                const comp = i.computer as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${comp?.serialNumber}` };
              }).find(o => o.value === transferForm['assignmentId']) || null}
              onChange={(_, newValue) => setTransferForm((p) => ({ ...p, assignmentId: newValue?.value || '' }))}
              renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select Assignment --" />}
              fullWidth
            />
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>TRANSFER TO :</Typography>
            <Autocomplete
              options={employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` }))}
              getOptionLabel={(opt) => opt.label}
              value={employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` })).find(o => o.value === transferForm['newEmployeeId']) || null}
              onChange={(_, newValue) => setTransferForm((p) => ({ ...p, newEmployeeId: newValue?.value || '' }))}
              renderInput={(params) => <TextField {...params} size="small" placeholder="-- Select New Employee --" />}
              fullWidth
            />
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>TRANSFER DATE :</Typography>
            <TextField fullWidth size="small" type="date" value={transferForm['transferDate'] || ''} onChange={(e) => setTransferForm((p) => ({ ...p, transferDate: e.target.value }))} InputLabelProps={{ shrink: true }} />
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>REMARKS :</Typography>
            <TextField fullWidth size="small" value={transferForm['remarks'] || ''} onChange={(e) => setTransferForm((p) => ({ ...p, remarks: e.target.value }))} />
          </Box>
          <Box sx={{ mt: 2.5, ml: '180px' }}>
            <Button variant="contained" color="secondary" onClick={handleTransfer} sx={{ px: 4 }}>TRANSFER ASSET</Button>
          </Box>
        </Paper>
      )}

      {/* TAB 3: History Table */}
      {tab === 3 && (
        <Paper elevation={2}>
          <TableContainer sx={{ maxHeight: 500 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 50 }}>S.No</TableCell>
                  <TableCell>Employee</TableCell>
                  <TableCell>Serial No.</TableCell>
                  <TableCell>Issue Date</TableCell>
                  <TableCell>Return Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Accessories</TableCell>
                  <TableCell>Remarks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {issues.length === 0 ? (
                  <TableRow><TableCell colSpan={8} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No issue records found</TableCell></TableRow>
                ) : (
                  issues.map((row, idx) => {
                    const emp = row.employee as { name?: string; employeeId?: string } | undefined;
                    const comp = row.computer as { serialNumber?: string } | undefined;
                    return (
                      <TableRow key={row.id}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell>{emp?.name} ({emp?.employeeId})</TableCell>
                        <TableCell>{comp?.serialNumber}</TableCell>
                        <TableCell>{row.issueDate ? new Date(row.issueDate).toLocaleDateString('en-IN') : '-'}</TableCell>
                        <TableCell>{row.returnDate ? new Date(row.returnDate).toLocaleDateString('en-IN') : '-'}</TableCell>
                        <TableCell><Chip label={row.status} size="small" color={row.status === 'ISSUED' ? 'warning' : row.status === 'RETURNED' ? 'success' : 'info'} /></TableCell>
                        <TableCell>{row.accessories || '-'}</TableCell>
                        <TableCell>{row.remarks || '-'}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
}
