import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetOtherComponentsQuery, useCreateOtherComponentMutation, useUpdateOtherComponentMutation, useDeleteOtherComponentMutation } from '../../../api/otherApi';

const FIELDS = [
  { key: 'itemName', label: 'ITEM NAME', required: true }, { key: 'companyMake', label: 'COMPANY MAKE' }, { key: 'modelNumber', label: 'MODEL NUMBER' },
  { key: 'serialNumber', label: 'SERIAL NUMBER', required: true }, { key: 'poNumber', label: 'PO NUMBER' },
  { key: 'poDate', label: 'PO DATE', type: 'date' as const }, { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
  { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const }, { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
  { key: 'assetNumber', label: 'ASSET NUMBER' }, { key: 'ipAddress', label: 'IP ADDRESS' },
  { key: 'status', label: 'STATUS', type: 'select' as const, options: ['AVAILABLE','ISSUED','DISPOSED','UNDER_REPAIR'].map((v) => ({ value: v, label: v })) },
  { key: 'remarks', label: 'REMARK' },
];
const TABLE_COLS = [
  { key: 'itemName', label: 'Item Name', width: 160 }, { key: 'companyMake', label: 'Make', width: 130 },
  { key: 'modelNumber', label: 'Model', width: 130 }, { key: 'serialNumber', label: 'Serial No.', width: 160 },
  { key: 'assetNumber', label: 'Asset No.', width: 130 }, { key: 'status', label: 'Status', width: 110 }, { key: 'location', label: 'Location', width: 130 },
];
export default function OtherMasterPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetOtherComponentsQuery({ search, page });
  const [createOtherComponent] = useCreateOtherComponentMutation(); const [updateOtherComponent] = useUpdateOtherComponentMutation(); const [deleteOtherComponent] = useDeleteOtherComponentMutation();
  return (
    <AssetMasterForm title="Other Components Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createOtherComponent(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateOtherComponent({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteOtherComponent(id).unwrap(); refetch(); }}
      onImport={() => {}} onExport={() => window.open('http://localhost:5000/api/other/export', '_blank')}
    />
  );
}
