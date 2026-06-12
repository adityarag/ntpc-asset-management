import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetCctvDevicesQuery, useCreateCctvDeviceMutation, useUpdateCctvDeviceMutation, useDeleteCctvDeviceMutation } from '../../../api/cctvApi';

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
  return (
    <AssetMasterForm title="CCTV Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createCctvDevice(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateCctvDevice({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteCctvDevice(id).unwrap(); refetch(); }}
      onImport={() => {}} onExport={() => window.open('http://localhost:5000/api/cctv/export', '_blank')}
    />
  );
}
