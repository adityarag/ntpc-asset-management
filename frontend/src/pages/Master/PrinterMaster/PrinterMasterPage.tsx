import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetPrintersQuery, useCreatePrinterMutation, useUpdatePrinterMutation, useDeletePrinterMutation } from '../../../api/printerApi';

const FIELDS = [
  { key: 'printerType', label: 'PRINTER/SCANNER', type: 'select' as const, required: true, options: ['INKJET','LASER','DOT_MATRIX','SCANNER','MULTIFUNCTION','PLOTTER','OTHER'].map((v) => ({ value: v, label: v.replace('_', ' ') })) },
  { key: 'make', label: 'MAKE' },
  { key: 'modelNumber', label: 'MODEL NUMBER' },
  { key: 'serialNumber', label: 'SERIAL NUMBER', required: true },
  { key: 'poNumber', label: 'PO NUMBER' },
  { key: 'poDate', label: 'PO DATE', type: 'date' as const },
  { key: 'warrantyStart', label: 'WARRANTY START', type: 'date' as const },
  { key: 'warrantyEnd', label: 'WARRANTY END', type: 'date' as const },
  { key: 'installationDate', label: 'INSTALLATION DATE', type: 'date' as const },
  { key: 'assetNumber', label: 'ASSET NUMBER' },
  { key: 'ipAddress', label: 'IP ADDRESS', placeholder: 'e.g. 192.168.1.1' },
  { key: 'status', label: 'STATUS', type: 'select' as const, options: ['AVAILABLE','ISSUED','DISPOSED','UNDER_REPAIR'].map((v) => ({ value: v, label: v })) },
  { key: 'remarks', label: 'REMARK' },
];

const TABLE_COLS = [
  { key: 'printerType', label: 'Type', width: 130 }, { key: 'make', label: 'Make', width: 130 },
  { key: 'modelNumber', label: 'Model', width: 130 }, { key: 'serialNumber', label: 'Serial No.', width: 160 },
  { key: 'assetNumber', label: 'Asset No.', width: 130 }, { key: 'status', label: 'Status', width: 110 }, { key: 'location', label: 'Location', width: 130 },
];

export default function PrinterMasterPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = useGetPrintersQuery({ search, page, limit: 50 });
  const [createPrinter] = useCreatePrinterMutation(); const [updatePrinter] = useUpdatePrinterMutation(); const [deletePrinter] = useDeletePrinterMutation();
  return (
    <AssetMasterForm title="Printer/Scanner Master Page..." fields={FIELDS} tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]} total={data?.meta?.total || 0} isLoading={isLoading}
      page={page} onPageChange={setPage} onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createPrinter(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updatePrinter({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deletePrinter(id).unwrap(); refetch(); }}
      onImport={() => {}} onExport={() => window.open('http://localhost:5000/api/printers/export', '_blank')}
    />
  );
}
