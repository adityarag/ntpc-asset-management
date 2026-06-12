import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetNetworkDevicesQuery, useCreateNetworkDeviceMutation, useUpdateNetworkDeviceMutation, useDeleteNetworkDeviceMutation } from '../../../api/networkApi';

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
  return (
    <AssetMasterForm title="Network Equipment Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createNetworkDevice(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateNetworkDevice({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteNetworkDevice(id).unwrap(); refetch(); }}
      onImport={() => {}} onExport={() => window.open('http://localhost:5000/api/network/export', '_blank')}
    />
  );
}
