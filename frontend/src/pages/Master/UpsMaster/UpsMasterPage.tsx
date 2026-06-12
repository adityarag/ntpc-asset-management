import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetUpsDevicesQuery, useCreateUpsDeviceMutation, useUpdateUpsDeviceMutation, useDeleteUpsDeviceMutation } from '../../../api/upsApi';

const FIELDS = [
  { key: 'upsRating', label: 'UPS RATING' }, { key: 'make', label: 'MAKE' }, { key: 'modelNumber', label: 'MODEL NUMBER' },
  { key: 'serialNumber', label: 'SERIAL NUMBER', required: true }, { key: 'poNumber', label: 'PO NUMBER' },
  { key: 'poDate', label: 'PO DATE', type: 'date' as const }, { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
  { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const }, { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
  { key: 'assetNumber', label: 'ASSET NUMBER' }, { key: 'ipAddress', label: 'IP ADDRESS' }, { key: 'remarks', label: 'REMARK' },
];
const TABLE_COLS = [
  { key: 'upsRating', label: 'Rating', width: 100 }, { key: 'make', label: 'Make', width: 130 },
  { key: 'modelNumber', label: 'Model', width: 130 }, { key: 'serialNumber', label: 'Serial No.', width: 160 },
  { key: 'assetNumber', label: 'Asset No.', width: 130 }, { key: 'status', label: 'Status', width: 110 }, { key: 'location', label: 'Location', width: 130 },
];
export default function UpsMasterPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetUpsDevicesQuery({ search, page });
  const [createUpsDevice] = useCreateUpsDeviceMutation(); const [updateUpsDevice] = useUpdateUpsDeviceMutation(); const [deleteUpsDevice] = useDeleteUpsDeviceMutation();
  return (
    <AssetMasterForm title="UPS Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createUpsDevice(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateUpsDevice({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteUpsDevice(id).unwrap(); refetch(); }}
      onImport={() => {}} onExport={() => window.open('http://localhost:5000/api/ups/export', '_blank')}
    />
  );
}
