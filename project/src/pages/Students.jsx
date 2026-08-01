import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Eye, Filter } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import studentService from '@/services/studentService';
import departmentService from '@/services/departmentService';
import Table from '@/components/table/Table';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import StudentForm from '@/components/forms/StudentForm';
import StatusBadge from '@/components/common/StatusBadge';
import { formatINR, formatPercent } from '@/utils/formatDate';

export default function Students() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: students = [], isLoading, error, refetch } = useFetch(['students'], studentService.getAll);
  const { data: departments = [] } = useFetch(['departments'], departmentService.getAll);
  const deptNames = departments.map((d) => d.name);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept = !deptFilter || s.department === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [students, search, deptFilter]);

  const pagination = usePagination(filtered, { pageSize: 8 });

  const createMutation = useMutation({ mutationFn: studentService.create, onSuccess: () => { qc.invalidateQueries(['students']); toast.success('Student added'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const updateMutation = useMutation({ mutationFn: ({ id, payload }) => studentService.update(id, payload), onSuccess: () => { qc.invalidateQueries(['students']); toast.success('Student updated'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const deleteMutation = useMutation({ mutationFn: studentService.remove, onSuccess: () => { qc.invalidateQueries(['students']); toast.success('Student deleted'); setDeleteTarget(null); }, onError: (e) => toast.error(e.message) });

  const handleSubmit = (values) => {
    if (editing) updateMutation.mutate({ id: editing.id, payload: values });
    else createMutation.mutate(values);
  };

  const columns = [
    { key: 'name', header: 'Student', render: (s) => (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
          {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </div>
        <div>
          <p className="font-medium text-secondary-800">{s.name}</p>
          <p className="text-xs text-secondary-500">{s.email}</p>
        </div>
      </div>
    )},
    { key: 'rollNumber', header: 'Roll No.' },
    { key: 'department', header: 'Dept', render: (s) => <span className="rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-600">{s.department}</span> },
    { key: 'year', header: 'Year' },
    { key: 'attendancePercentage', header: 'Attendance', render: (s) => (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary-200">
          <div className={`h-full rounded-full ${s.attendancePercentage >= 75 ? 'bg-success-500' : 'bg-danger-500'}`} style={{ width: `${s.attendancePercentage}%` }} />
        </div>
        <span className="text-xs font-medium text-secondary-600">{formatPercent(s.attendancePercentage)}</span>
      </div>
    )},
    { key: 'feeStatus', header: 'Fee', render: (s) => <StatusBadge status={s.feeStatus} /> },
    { key: 'totalFee', header: 'Fee', align: 'right', render: (s) => <span className="font-medium text-secondary-700">{formatINR(s.totalFee)}</span> },
    { key: 'actions', header: '', align: 'right', render: (s) => (
      <div className="flex items-center justify-end gap-1">
        <button onClick={(e) => { e.stopPropagation(); navigate(`/students/${s.id}`); }} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-secondary-100 hover:text-primary-600" aria-label="View"><Eye className="h-4 w-4" /></button>
        <button onClick={(e) => { e.stopPropagation(); setEditing(s); setModalOpen(true); }} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-secondary-100 hover:text-primary-600" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
        <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(s); }} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-danger-50 hover:text-danger-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-800">Students</h1>
          <p className="text-sm text-secondary-500">Manage student records, profiles and fee status.</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Student
        </Button>
      </div>

      {/* Filters */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); pagination.setPage(1); }} placeholder="Search by name, roll number or email…" className="input-base pl-10" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-secondary-400" />
          <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); pagination.setPage(1); }} className="input-base w-auto min-w-[160px]">
            <option value="">All Departments</option>
            {deptNames.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <Table
        columns={columns}
        data={pagination.paginated}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="No students found"
        emptyDescription="Adjust your search or add a new student to get started."
        onRowClick={(s) => navigate(`/students/${s.id}`)}
        pagination={{
          page: pagination.page,
          totalPages: pagination.totalPages,
          totalItems: pagination.totalItems,
          onPageChange: pagination.setPage,
        }}
      />

      {/* Add/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student' : 'Add Student'}
        description={editing ? `Update ${editing.name}'s record` : 'Create a new student record'}
        size="lg"
      >
        <StudentForm
          initial={editing}
          departments={deptNames}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Student"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-secondary-600">
          Are you sure you want to delete <span className="font-semibold text-secondary-800">{deleteTarget?.name}</span>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
