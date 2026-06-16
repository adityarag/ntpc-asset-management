import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetCctvDevicesQuery, useCreateCctvDeviceMutation, useUpdateCctvDeviceMutation, useDeleteCctvDeviceMutation, useImportCctvDevicesMutation } from '../../../api/cctvApi';
import * as XLSX from 'xlsx';
import { useSnackbar } from 'notistack';
import AssetHistoryDialog from '../../../components/common/AssetHistoryDialog';

const FIELDS = [
  { key: 'cctvType', label: 'CCTV TYPE', type: 'select' as const, required: true, options: ['IP_CAMERA','ANALOG_CAMERA','PTZ_CAMERA','DOME_CAMERA','BULLET_CAMERA','DVR','NVR','OTHER'].map((v) => ({ value: v, label: v.replace('_', ' ') })) },
  { key: 'make', label: 'MAKE' }, { key: 'modelNumber', label: 'MODEL NUMBER' },
  { key: 'serialNumber', label: 'SERIAL NUMBER', required: true }, { key: 'poNumber', label: 'PO NUMBER' },
  { key: 'poDate', label: 'PO DATE', type: 'date' as const }, { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
  { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const }, { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
  { key: 'assetNumber', label: 'ASSET NUMBER' }, { key: 'ipAddress', label: 'IP ADDRESS' },
  { key: 'status', label: 'STATUS', type: 'select' as const, options: ['AVAILABLE','ISSUED','DISPOSED','UNDER_REPAIR'].map((v) => ({ value: v, label: v })) },
  { key: 'remarks', label: 'REMARK' },
];
const TABLE_COLS = [
  { key: 'cctvType', label: 'Type', width: 130 }, { key: 'make', label: 'Make', width: 130 },
  { key: 'modelNumber', label: 'Model', width: 130 }, { key: 'serialNumber', label: 'Serial No.', width: 160 },
  { key: 'assetNumber', label: 'Asset No.', width: 130 }, { key: 'status', label: 'Status', width: 110 }, { key: 'location', label: 'Location', width: 130 },
];
export default function CctvMasterPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetCctvDevicesQuery({ search, page });
  const [createCctvDevice] = useCreateCctvDeviceMutation(); const [updateCctvDevice] = useUpdateCctvDeviceMutation(); const [deleteCctvDevice] = useDeleteCctvDeviceMutation();
  const [importCctvDevices] = useImportCctvDevicesMutation();
  const { enqueueSnackbar } = useSnackbar();

  const [historyDialog, setHistoryDialog] = useState<{ open: boolean; id: string }>({ open: false, id: '' });

  const handleDownloadFormat = () => {
    const ws = XLSX.utils.json_to_sheet([{ 'CCTV Type': '', 'Serial Number': '', 'Make': '', 'Model Number': '' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Format');
    XLSX.writeFile(wb, 'CCTV_Import_Format.xlsx');
  };

  const handleImport = async (file: File) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await importCctvDevices(fd).unwrap();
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
      title="CCTV Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createCctvDevice(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateCctvDevice({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteCctvDevice(id).unwrap(); refetch(); }}
      onImport={handleImport} onExport={() => window.open(`http://localhost:5000/api/cctv/export?token=${localStorage.getItem('ntpc_token')}`, '_blank')}
      onViewHistory={(row) => setHistoryDialog({ open: true, id: row['id'] as string })}
      onDownloadFormat={handleDownloadFormat}
    />
    <AssetHistoryDialog
      open={historyDialog.open}
      onClose={() => setHistoryDialog({ open: false, id: '' })}
      assetType="CCTV"
      assetId={historyDialog.id}
    />
    </>
  );
}
