import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetEmployeesQuery, useCreateEmployeeMutation, useUpdateEmployeeMutation, useDeleteEmployeeMutation, useImportEmployeesMutation } from '../../../api/employeeApi';
import * as XLSX from 'xlsx';
import { useSnackbar } from 'notistack';

const FIELDS = [
  { key: 'name', label: 'NAME', required: true },
  { key: 'employeeId', label: 'EMP ID', required: true },
  { key: 'designation', label: 'DESIGNATION' },
  { key: 'contactNumber', label: 'CONTACT NUMBER' },
  { key: 'emailId', label: 'EMAIL ID', type: 'email' as const },
  { key: 'raxNumber', label: 'RAX NO.' },
  { key: 'location', label: 'LOCATION', type: 'select' as const, options: [{ value: 'PLANT_AREA', label: 'Plant Area' }, { value: 'ADMIN_BUILDING', label: 'Admin Building' }, { value: 'SERVICE_BUILDING', label: 'Service Building' }, { value: 'TOWNSHIP', label: 'Township' }] },
  { key: 'subLocation', label: 'SUB LOCATION' },
  { key: 'remarks', label: 'REMARK' },
];

const TABLE_COLS = [
  { key: 'name', label: 'Employee Name', width: 200 },
  { key: 'employeeId', label: 'Emp ID', width: 120 },
  { key: 'designation', label: 'Designation', width: 180 },
  { key: 'location', label: 'Location', width: 150 },
];

export default function EmployeeMasterPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, refetch } = useGetEmployeesQuery({ search, page, limit: 50 });
  const [createEmployee] = useCreateEmployeeMutation();
  const [updateEmployee] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const [importEmployees] = useImportEmployeesMutation();
  const { enqueueSnackbar } = useSnackbar();

  const handleDownloadFormat = () => {
    const ws = XLSX.utils.json_to_sheet([{ 'Employee ID': '', 'Name': '', 'Designation': '', 'Location': '', 'Sub Location': '', 'Contact Number': '', 'Email ID': '', 'RAX No': '', 'Remarks': '' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Format');
    XLSX.writeFile(wb, 'Employee_Import_Format.xlsx');
  };

  const handleImport = async (file: File) => {
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await importEmployees(fd).unwrap();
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
    <AssetMasterForm
      title="Employee Master Page..."
      fields={FIELDS}
      tableColumns={TABLE_COLS}
      data={(data?.data || []) as unknown as Record<string, unknown>[]}
      total={data?.meta?.total || 0}
      isLoading={isLoading}
      page={page}
      onPageChange={setPage}
      onSearch={(q) => { setSearch(q); setPage(1); }}
      onCreate={async (vals) => { await createEmployee(vals as never).unwrap(); refetch(); }}
      onUpdate={async (id, vals) => { await updateEmployee({ id, ...vals } as never).unwrap(); refetch(); }}
      onDelete={async (id) => { await deleteEmployee(id).unwrap(); refetch(); }}
      onImport={handleImport}
      onDownloadFormat={handleDownloadFormat}
    />
  );
}
