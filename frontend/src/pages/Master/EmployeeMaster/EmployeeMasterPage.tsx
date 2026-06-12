import { useState } from 'react';
import AssetMasterForm from '../../../components/common/AssetMasterForm';
import { useGetEmployeesQuery, useCreateEmployeeMutation, useUpdateEmployeeMutation, useDeleteEmployeeMutation } from '../../../api/employeeApi';

const FIELDS = [
  { key: 'name', label: 'NAME', required: true },
  { key: 'employeeId', label: 'EMP ID', required: true },
  { key: 'designation', label: 'DESIGNATION' },
  { key: 'contactNumber', label: 'CONTACT NUMBER' },
  { key: 'emailId', label: 'EMAIL ID', type: 'email' as const },
  { key: 'raxNumber', label: 'RAX NO.' },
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
      onImport={() => {}}
    />
  );
}
