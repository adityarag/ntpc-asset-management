import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetComputersQuery, useCreateComputerMutation, useUpdateComputerMutation, useDeleteComputerMutation, useImportComputersMutation } from '../../../api/computerApi';
import * as XLSX from 'xlsx';
import { useSnackbar } from 'notistack';
import AssetHistoryDialog from '../../../components/common/AssetHistoryDialog';

const getFields = (values: Record<string, unknown>) => {
  const baseFields = [
    { key: 'computerType', label: 'COMPUTER TYPE', type: 'select' as const, options: ['DESKTOP','LAPTOP','SERVER','WORKSTATION','ALL_IN_ONE','MINI_PC','OTHER'].map((v) => ({ value: v, label: v.replace('_', ' ') })), required: true },
  ];

  if (values.computerType === 'ALL_IN_ONE') {
    return [
      ...baseFields,
      { key: 'cpuMake', label: 'MAKE' },
      { key: 'modelNumber', label: 'MODEL' },
      { key: 'assetNumber', label: 'IT ASSET NUMBER' },
      { key: 'serialNumber', label: 'SERIAL NUMBER', required: true },
      { key: 'hostName', label: 'HOSTNAME' },
      { key: 'ipAddress', label: 'IP ADDRESS', placeholder: 'e.g. 192.168.1.1' },
      { key: 'issueDate', label: 'DATE OF ISSUE', type: 'date' as const },
      { key: 'issuePurpose', label: 'ISSUE PURPOSE' },
      { key: 'remarks', label: 'REMARKS' },
    ];
  }

  const hideCpuMakeAndMac = ['LAPTOP', 'SERVER', 'WORKSTATION', 'OTHER'].includes(values.computerType as string);

  return [
    ...baseFields,
    ...(hideCpuMakeAndMac ? [] : [{ key: 'cpuMake', label: 'CPU MAKE' }]),
    { key: 'modelNumber', label: 'MODEL NUMBER' },
    { key: 'serialNumber', label: 'SERIAL NUMBER', required: true },
    { key: 'poNumber', label: 'PO NUMBER' },
    { key: 'poDate', label: 'PO DATE', type: 'date' as const },
    { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
    { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const },
    { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
    { key: 'assetNumber', label: 'ASSET NUMBER' },
    { key: 'ipAddress', label: 'IP ADDRESS', placeholder: 'e.g. 192.168.1.1' },
    ...(hideCpuMakeAndMac ? [] : [{ key: 'macAddress', label: 'MAC ADDRESS' }]),
    { key: 'remarks', label: 'REMARK' },
  ];
};

const TABLE_COLS = [
  { key: 'computerType', label: 'Type', width: 110 },
  { key: 'cpuMake', label: 'CPU Make', width: 130 },
  { key: 'modelNumber', label: 'Model No.', width: 130 },
  { key: 'serialNumber', label: 'Serial No.', width: 160 },
  { key: 'assetNumber', label: 'Asset No.', width: 130 },
  { key: 'ipAddress', label: 'IP Address', width: 130 },
  { key: 'status', label: 'Status', width: 110 },
  { key: 'location', label: 'Location', width: 130 },
];

export default function ComputerMasterPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetComputersQuery({ search, page, limit: 50 });
  const [createComputer] = useCreateComputerMutation();
  const [updateComputer] = useUpdateComputerMutation();
  const [deleteComputer] = useDeleteComputerMutation();
  const [importComputers] = useImportComputersMutation();
  const { enqueueSnackbar } = useSnackbar();
  
  const [historyDialog, setHistoryDialog] = useState<{ open: boolean; id: string }>({ open: false, id: '' });

  const handleDownloadFormat = () => {
    const ws = XLSX.utils.json_to_sheet([{ 'Computer Type': '', 'CPU Make': '', 'Model Number': '', 'Serial Number': '', 'PO Number': '', 'Asset Number': '', 'IP Address': '', 'MAC Address': '', 'Remarks': '' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Format');
    XLSX.writeFile(wb, 'Computer_Import_Format.xlsx');
  };

  const handleImport = async (file: File) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await importComputers(fd).unwrap();
      if (res.data?.errors && res.data.errors.length > 0) {
        enqueueSnackbar(`${res.data.imported} imported, ${res.data.errors.length} failed. First error: ${res.data.errors[0]}`, { variant: 'warning', autoHideDuration: 6000 });
      } else {
        enqueueSnackbar(res.message || 'Imported successfully', { variant: 'success' });
      }
      refetch();
    } catch (err: any) {
      enqueueSnackbar(err?.data?.message || 'Import failed', { variant: 'error' });
    }
  };

  return (
    <>
    <AssetMasterForm
      title="Computer Master Page..."
      fields={getFields}
      tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]}
      total={data?.meta?.total || 0}
      isLoading={isLoading}
      page={page}
      onPageChange={setPage}
      onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createComputer(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateComputer({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteComputer(id).unwrap(); refetch(); }}
      onImport={handleImport}
      onDownloadFormat={handleDownloadFormat}
      onExport={() => { window.open(`http://localhost:5000/api/computers/export?token=${localStorage.getItem('ntpc_token')}`, '_blank'); }}
      onViewHistory={(row) => setHistoryDialog({ open: true, id: row['id'] as string })}
    />
    <AssetHistoryDialog
      open={historyDialog.open}
      onClose={() => setHistoryDialog({ open: false, id: '' })}
      assetType="COMPUTER"
      assetId={historyDialog.id}
    />
    </>
  );
}
