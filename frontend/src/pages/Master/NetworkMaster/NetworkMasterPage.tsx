import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetNetworkDevicesQuery, useCreateNetworkDeviceMutation, useUpdateNetworkDeviceMutation, useDeleteNetworkDeviceMutation, useImportNetworkDevicesMutation } from '../../../api/networkApi';
import * as XLSX from 'xlsx';
import { useSnackbar } from 'notistack';
import AssetHistoryDialog from '../../../components/common/AssetHistoryDialog';

const FIELDS = [
  { key: 'componentType', label: 'COMPONENT TYPE', type: 'select' as const, required: true, options: ['SWITCH','ROUTER','FIREWALL','ACCESS_POINT','MODEM','PATCH_PANEL','MEDIA_CONVERTER','OTHER'].map((v) => ({ value: v, label: v.replace('_', ' ') })) },
  { key: 'companyMake', label: 'COMPANY MAKE' }, { key: 'modelNumber', label: 'MODEL NUMBER' },
  { key: 'serialNumber', label: 'SERIAL NUMBER', required: true }, { key: 'poNumber', label: 'PO NUMBER' },
  { key: 'poDate', label: 'PO DATE', type: 'date' as const }, { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
  { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const }, { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
  { key: 'assetNumber', label: 'ASSET NUMBER' }, { key: 'ipAddress', label: 'IP ADDRESS', placeholder: 'e.g. 192.168.1.1' },
  { key: 'status', label: 'STATUS', type: 'select' as const, options: ['AVAILABLE','ISSUED','DISPOSED','UNDER_REPAIR'].map((v) => ({ value: v, label: v })) },
  { key: 'remarks', label: 'REMARK' },
];
const TABLE_COLS = [
  { key: 'componentType', label: 'Type', width: 140 }, { key: 'companyMake', label: 'Make', width: 130 },
  { key: 'serialNumber', label: 'Serial No.', width: 160 }, { key: 'assetNumber', label: 'Asset No.', width: 130 },
  { key: 'ipAddress', label: 'IP Address', width: 130 }, { key: 'status', label: 'Status', width: 110 }, { key: 'location', label: 'Location', width: 130 },
];

export default function NetworkMasterPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetNetworkDevicesQuery({ search, page });
  const [createNetworkDevice] = useCreateNetworkDeviceMutation(); const [updateNetworkDevice] = useUpdateNetworkDeviceMutation(); const [deleteNetworkDevice] = useDeleteNetworkDeviceMutation();
  const [importNetworkDevices] = useImportNetworkDevicesMutation();
  const { enqueueSnackbar } = useSnackbar();

  const [historyDialog, setHistoryDialog] = useState<{ open: boolean; id: string }>({ open: false, id: '' });

  const handleDownloadFormat = () => {
    const ws = XLSX.utils.json_to_sheet([{ 'Component Type': '', 'Serial Number': '', 'Company Make': '', 'Model Number': '', 'Asset Number': '' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Format');
    XLSX.writeFile(wb, 'Network_Import_Format.xlsx');
  };

  const handleImport = async (file: File) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await importNetworkDevices(fd).unwrap();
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
      title="Network Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createNetworkDevice(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateNetworkDevice({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteNetworkDevice(id).unwrap(); refetch(); }}
      onImport={handleImport}      onExport={() => { window.open(`http://localhost:5000/api/network/export?token=${localStorage.getItem('ntpc_token')}`, '_blank'); }}
      onViewHistory={(row) => setHistoryDialog({ open: true, id: row['id'] as string })}
      onDownloadFormat={handleDownloadFormat}
    />
    <AssetHistoryDialog
      open={historyDialog.open}
      onClose={() => setHistoryDialog({ open: false, id: '' })}
      assetType="NETWORK"
      assetId={historyDialog.id}
    />
    </>
  );
}
