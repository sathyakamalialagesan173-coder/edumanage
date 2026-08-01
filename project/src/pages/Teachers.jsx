import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import teacherService from '@/services/teacherService';
import departmentService from '@/services/departmentService';
import Table from '@/components/table/Table';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import TeacherForm from '@/components/forms/TeacherForm';

export default function Teachers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: teachers = [], isLoading, error, refetch } = useFetch(['teachers'], teacherService.getAll);
  const { data: departments = [] } = useFetch(['departments'], departmentService.getAll);
  const deptNames = departments.map((d) => d.name);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) =>
      !q || t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const pagination = usePagination(filtered, { pageSize: 8 });

  const createMutation = useMutation({ mutationFn: teacherService.create, onSuccess: () => { qc.invalidateQueries(['teachers']); toast.success('Teacher added'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const updateMutation = useMutation({ mutationFn: ({ id, payload }) => teacherService.update(id, payload), onSuccess: () => { qc.invalidateQueries(['teachers']); toast.success('Teacher updated'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const deleteMutation = useMutation({ mutationFn: teacherService.remove, onSuccess: () => { qc.invalidateQueries(['teachers']); toast.success('Teacher deleted'); setDeleteTarget(null); }, onError: (e) => toast.error(e.message) });

  const handleSubmit = (values) => {
    if (editing) updateMutation.mutate({ id: editing.id, payload: values });
    else createMutation.mutate(values);
  };

  const columns = [
    { key: 'name', header: 'Teacher', render: (t) => (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-200 text-xs font-semibold text-secondary-700">
          {t.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </div>
        <div><p className="font-medium text-secondary-800">{t.name}</p><p className="text-xs text-secondary-500">{t.email}</p></div>
      </div>
    )},
    { key: 'subject', header: 'Subject' },
    { key: 'department', header: 'Department', render: (t) => <span className="rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-600">{t.department}</span> },
    { key: 'experience', header: 'Experience', render: (t) => `${t.experience} yrs` },
    { key: 'contact', header: 'Contact' },
    { key: 'actions', header: '', align: 'right', render: (t) => (
      <div className="flex items-center justify-end gap-1">
        <button onClick={() => { setEditing(t); setModalOpen(true); }} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-secondary-100 hover:text-primary-600" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
        <button onClick={() => setDeleteTarget(t)} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-danger-50 hover:text-danger-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-secondary-800">Teachers</h1><p className="text-sm text-secondary-500">Manage faculty members and their subjects.</p></div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="h-4 w-4" /> Add Teacher</Button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); pagination.setPage(1); }} placeholder="Search by name, email or subject…" className="input-base pl-10" />
        </div>
      </div>

      <Table
        columns={columns}
        data={pagination.paginated}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="No teachers found"
        emptyDescription="Add a teacher to get started."
        pagination={{ page: pagination.page, totalPages: pagination.totalPages, totalItems: pagination.totalItems, onPageChange: pagination.setPage }}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Teacher' : 'Add Teacher'} size="lg">
        <TeacherForm initial={editing} departments={deptNames} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Teacher" size="sm"
        footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</Button></>}>
        <p className="text-sm text-secondary-600">Delete <span className="font-semibold text-secondary-800">{deleteTarget?.name}</span>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}
