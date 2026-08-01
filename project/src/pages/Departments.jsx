import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Building2, Power } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import departmentService from '@/services/departmentService';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import DepartmentForm from '@/components/forms/DepartmentForm';
import EmptyState from '@/components/common/EmptyState';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';

export default function Departments() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: departments = [], isLoading, error, refetch } = useFetch(['departments'], departmentService.getAll);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return departments.filter((d) =>
      !q || d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || d.hodName.toLowerCase().includes(q)
    );
  }, [departments, search]);

  const createMutation = useMutation({ mutationFn: departmentService.create, onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department added'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const updateMutation = useMutation({ mutationFn: ({ id, payload }) => departmentService.update(id, payload), onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department updated'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const deleteMutation = useMutation({ mutationFn: departmentService.remove, onSuccess: () => { qc.invalidateQueries(['departments']); toast.success('Department deleted'); setDeleteTarget(null); }, onError: (e) => toast.error(e.message) });
  const toggleMutation = useMutation({ mutationFn: ({ id, payload }) => departmentService.update(id, payload), onSuccess: () => qc.invalidateQueries(['departments']), onError: (e) => toast.error(e.message) });

  const handleSubmit = (values) => {
    if (editing) updateMutation.mutate({ id: editing.id, payload: values });
    else createMutation.mutate(values);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-secondary-800">Departments</h1><p className="text-sm text-secondary-500">Create, edit and manage academic departments.</p></div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="h-4 w-4" /> Add Department</Button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, code or HOD…" className="input-base pl-10" />
        </div>
      </div>

      {isLoading ? <Loader /> : error ? <ErrorState message={error.message} onRetry={refetch} /> : filtered.length === 0 ? (
        <div className="card"><EmptyState title="No departments found" description="Add a department to get started." /></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <div key={d.id} className={`card p-5 transition hover:shadow-card-hover ${d.enabled ? '' : 'opacity-60'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-secondary-800">{d.name}</h3>
                    <p className="text-xs font-medium text-primary-600">{d.code}</p>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${d.enabled ? 'bg-success-100 text-success-700' : 'bg-secondary-100 text-secondary-500'}`}>
                  {d.enabled ? 'Active' : 'Disabled'}
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-secondary-500">{d.description || 'No description provided.'}</p>

              <div className="mt-4 space-y-2 border-t border-secondary-100 pt-3 text-sm">
                <div className="flex justify-between"><span className="text-secondary-400">HOD</span><span className="font-medium text-secondary-700">{d.hodName}</span></div>
                <div className="flex justify-between"><span className="text-secondary-400">Students</span><span className="font-medium text-secondary-700">{d.totalStudents}</span></div>
                <div className="flex justify-between"><span className="text-secondary-400">Teachers</span><span className="font-medium text-secondary-700">{d.totalTeachers}</span></div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => { setEditing(d); setModalOpen(true); }}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => toggleMutation.mutate({ id: d.id, payload: { enabled: !d.enabled } })}>
                  <Power className="h-3.5 w-3.5" /> {d.enabled ? 'Disable' : 'Enable'}
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto text-danger-600 hover:bg-danger-50" onClick={() => setDeleteTarget(d)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'} size="md">
        <DepartmentForm initial={editing} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Department" size="sm"
        footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</Button></>}>
        <p className="text-sm text-secondary-600">Delete department <span className="font-semibold text-secondary-800">{deleteTarget?.name}</span>? Students assigned to it will remain, but the department will no longer appear in filters.</p>
      </Modal>
    </div>
  );
}
