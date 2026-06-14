import { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Tab, Tabs, Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Chip, Autocomplete } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useGetEmployeesQuery } from '../../../api/employeeApi';
import { useGetUpsDevicesQuery } from '../../../api/upsApi';
import { useGetIssuesQuery, useIssueAssetMutation, useReturnAssetMutation } from '../../../api/issueApi';

export default function UpsIssuePage() {
  const [tab, setTab] = useState(0);
  const [form, setForm] = useState<Record<string, string>>({});
  const [returnForm, setReturnForm] = useState<Record<string, string>>({});
  const { enqueueSnackbar } = useSnackbar();

  const { data: empData } = useGetEmployeesQuery({ limit: 500 });
  const { data: devData, refetch: refetchD } = useGetUpsDevicesQuery({ status: 'AVAILABLE', limit: 500 });
  const { data: issueData, refetch: refetchI } = useGetIssuesQuery({ assetType: 'UPS', status: 'ISSUED', limit: 50 });
    const [issueAsset] = useIssueAssetMutation();
  const [returnAsset] = useReturnAssetMutation();

  const employees = empData?.data || [];
  const devices = devData?.data || [];
  const issues = issueData?.data || [];
    
  const handleIssue = async () => {
    if (!form['employeeId'] || !form['assetId']) {
      enqueueSnackbar('Employee and UPS are required', { variant: 'warning' });
      return;
    }
    try {
      await issueAsset({
        employeeId: form['employeeId'],
        assetType: 'UPS',
        assetId: form['assetId'],
        issueDate: form['issueDate'],
        location: form['location'],
        subLocation: form['subLocation'],
        remarks: form['remarks'],
      }).unwrap();
      enqueueSnackbar('UPS issued successfully!', { variant: 'success' });
      setForm({});
      refetchD();
      refetchI();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Issue failed', { variant: 'error' });
    }
  };

  const handleReturn = async () => {
    if (!returnForm['assignmentId']) {
      enqueueSnackbar('Select an assignment to return', { variant: 'warning' });
      return;
    }
    try {
      await returnAsset({
        assignmentId: returnForm['assignmentId'],
        returnDate: returnForm['returnDate'],
        remarks: returnForm['remarks'],
      }).unwrap();
      enqueueSnackbar('UPS returned!', { variant: 'success' });
      setReturnForm({});
      refetchD();
      refetchI();
    } catch (err: unknown) {
      enqueueSnackbar((err as { data?: { message?: string } })?.data?.message || 'Return failed', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>UPS Issue Page</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: '1px solid #E0E0E0' }}>
        <Tab label="Issue UPS" />
        <Tab label="Return UPS" />
        <Tab label="Issue History" />
      </Tabs>

      {tab === 0 && (
        <Paper elevation={2} sx={{ p: 3, maxWidth: 700 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
            {[
              { key: 'employeeId', label: 'USER NAME', type: 'select' as const, options: employees.map((e) => ({ value: e.id, label: `${e.name} (${e.employeeId})` })) },
              { key: 'assetId', label: 'UPS NAME', type: 'select' as const, options: devices.map((d) => ({ value: d.id, label: `${d.make || ''} ${d.upsRating || ''} — ${d.serialNumber}` })) },
              { key: 'issueDate', label: 'ISSUE DATE', type: 'date' as const },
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
            <TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form["subLocation"] || ""} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />
          </Box>
          <Box sx={{ mt: 2.5, ml: '180px' }}>
            <Button variant="contained" color="secondary" onClick={handleIssue} sx={{ px: 4 }}>ISSUE ASSET</Button>
          </Box>
        </Paper>
      )}

      {tab === 1 && (
        <Paper elevation={2} sx={{ p: 3, maxWidth: 600 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '180px 1fr', rowGap: 1.5, columnGap: 2, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right', pr: 1 }}>SELECT ISSUED UPS :</Typography>
            <Autocomplete
              options={issues.map((i) => {
                const d = i.upsDevice as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${d?.serialNumber}` };
              })}
              getOptionLabel={(opt) => opt.label}
              value={issues.map((i) => {
                const d = i.upsDevice as { serialNumber?: string } | undefined;
                const emp = i.employee as { name?: string } | undefined;
                return { value: i.id, label: `${emp?.name} — ${d?.serialNumber}` };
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

      {tab === 2 && (
        <Paper elevation={2}>
          <TableContainer sx={{ maxHeight: 500 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Employee</TableCell>
                  <TableCell>UPS Serial</TableCell>
                  <TableCell>Issue Date</TableCell>
                  <TableCell>Return Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {issues.length === 0 ? (
                  <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 4, color: '#9E9E9E' }}>No issue records found</TableCell></TableRow>
                ) : (
                  issues.map((r, i) => {
                    const d = r.upsDevice as { serialNumber?: string } | undefined;
                    const emp = r.employee as { name?: string } | undefined;
                    return (
                      <TableRow key={r.id}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell>{emp?.name}</TableCell>
                        <TableCell>{d?.serialNumber}</TableCell>
                        <TableCell>{r.issueDate ? new Date(r.issueDate).toLocaleDateString('en-IN') : '-'}</TableCell>
                        <TableCell>{r.returnDate ? new Date(r.returnDate).toLocaleDateString('en-IN') : '-'}</TableCell>
                        <TableCell><Chip label={r.status} size="small" color={r.status === 'ISSUED' ? 'warning' : 'success'} /></TableCell>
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
