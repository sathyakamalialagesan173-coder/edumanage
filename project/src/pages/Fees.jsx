import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Wallet, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import feeService from '@/services/feeService';
import studentService from '@/services/studentService';
import Table from '@/components/table/Table';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import FeeForm from '@/components/forms/FeeForm';
import StatusBadge from '@/components/common/StatusBadge';
import { formatINR, formatINRCompact, formatDate, todayISO } from '@/utils/formatDate';
import { ACADEMIC_SESSIONS, FEE_STATUS_OPTIONS } from '@/utils/constants';

function SummaryCard({ icon: Icon, label, value, tone }) {
  const tones = { success: 'bg-success-50 text-success-600', warning: 'bg-warning-50 text-warning-600', danger: 'bg-danger-50 text-danger-600', primary: 'bg-primary-50 text-primary-600' };
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
      <div><p className="text-lg font-bold text-secondary-800">{value}</p><p className="text-xs text-secondary-500">{label}</p></div>
    </div>
  );
}

export default function Fees() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dueFilter, setDueFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dueEditTarget, setDueEditTarget] = useState(null);

  const { data: fees = [], isLoading, error, refetch } = useFetch(['fees'], feeService.getAll);
  const { data: students = [] } = useFetch(['students'], studentService.getAll);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fees.filter((f) => {
      const ms = !q || f.studentName.toLowerCase().includes(q) || f.rollNumber.toLowerCase().includes(q);
      const md = !deptFilter || f.department === deptFilter;
      const my = !yearFilter || f.academicYear === yearFilter;
      const mst = !statusFilter || f.status === statusFilter;
      const mDue = !dueFilter || (dueFilter === 'overdue' && f.dueDate && f.dueDate < todayISO() && f.status !== 'Paid') || (dueFilter === 'upcoming' && f.dueDate && f.dueDate >= todayISO());
      return ms && md && my && mst && mDue;
    });
  }, [fees, search, deptFilter, yearFilter, statusFilter, dueFilter]);

  const pagination = usePagination(filtered, { pageSize: 8 });

  const summary = useMemo(() => {
    const collected = filtered.reduce((s, f) => s + f.paidAmount, 0);
    const pending = filtered.reduce((s, f) => s + f.pendingAmount, 0);
    const total = filtered.reduce((s, f) => s + f.totalFee, 0);
    return { collected, pending, total };
  }, [filtered]);

  const deptSummary = useMemo(() => {
    const map = {};
    filtered.forEach((f) => {
      if (!map[f.department]) map[f.department] = { department: f.department, collected: 0, pending: 0 };
      map[f.department].collected += f.paidAmount;
      map[f.department].pending += f.pendingAmount;
    });
    return Object.values(map);
  }, [filtered]);

  const createMutation = useMutation({ mutationFn: feeService.create, onSuccess: (rec) => { qc.invalidateQueries(['fees']); toast.success('Fee record added'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const updateMutation = useMutation({ mutationFn: ({ id, payload }) => feeService.update(id, payload), onSuccess: () => { qc.invalidateQueries(['fees']); toast.success('Fee record updated'); setModalOpen(false); }, onError: (e) => toast.error(e.message) });
  const deleteMutation = useMutation({ mutationFn: feeService.remove, onSuccess: () => { qc.invalidateQueries(['fees']); toast.success('Fee record deleted'); setDeleteTarget(null); }, onError: (e) => toast.error(e.message) });
  const dueMutation = useMutation({ mutationFn: ({ id, payload }) => feeService.update(id, payload), onSuccess: () => { qc.invalidateQueries(['fees']); toast.success('Due date updated'); setDueEditTarget(null); }, onError: (e) => toast.error(e.message) });

  const handleSubmit = (values) => {
    const student = students.find((s) => s.id === values.studentId);
    const payload = { ...values, studentName: student?.name || '', rollNumber: student?.rollNumber || '', department: student?.department || '' };
    if (editing) updateMutation.mutate({ id: editing.id, payload });
    else createMutation.mutate(payload);
  };

  const columns = [
    { key: 'studentName', header: 'Student', render: (f) => <div><p className="font-medium text-secondary-800">{f.studentName}</p><p className="text-xs text-secondary-500">{f.rollNumber}</p></div> },
    { key: 'department', header: 'Dept', render: (f) => <span className="rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-600">{f.department}</span> },
    { key: 'academicYear', header: 'Academic Year' },
    { key: 'totalFee', header: 'Total', align: 'right', render: (f) => formatINR(f.totalFee) },
    { key: 'paidAmount', header: 'Paid', align: 'right', render: (f) => <span className="font-medium text-success-600">{formatINR(f.paidAmount)}</span> },
    { key: 'pendingAmount', header: 'Pending', align: 'right', render: (f) => <span className="font-medium text-warning-600">{formatINR(f.pendingAmount)}</span> },
    { key: 'dueDate', header: 'Due Date', render: (f) => (
      <button onClick={() => setDueEditTarget(f)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-secondary-600 transition hover:bg-secondary-100">
        <CalendarIcon /> {formatDate(f.dueDate)}
      </button>
    )},
    { key: 'status', header: 'Status', render: (f) => <StatusBadge status={f.status} /> },
    { key: 'actions', header: '', align: 'right', render: (f) => (
      <div className="flex items-center justify-end gap-1">
        <button onClick={() => { setEditing(f); setModalOpen(true); }} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-secondary-100 hover:text-primary-600" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
        <button onClick={() => setDeleteTarget(f)} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-danger-50 hover:text-danger-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-secondary-800">Fees</h1><p className="text-sm text-secondary-500">Manage fee collection, dues and department-wise summaries.</p></div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus className="h-4 w-4" /> Add Fee Record</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard icon={Wallet} label="Total Fee (filtered)" value={formatINRCompact(summary.total)} tone="primary" />
        <SummaryCard icon={CheckCircle2} label="Collected" value={formatINRCompact(summary.collected)} tone="success" />
        <SummaryCard icon={Clock} label="Pending" value={formatINRCompact(summary.pending)} tone="warning" />
      </div>

      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); pagination.setPage(1); }} placeholder="Search student…" className="input-base pl-10" />
        </div>
        <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Departments</option>
          {['ECE','EEE','Mechanical','Civil','Biomedical','CSE','IT','AIDS','CSBS'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Sessions</option>
          {ACADEMIC_SESSIONS.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Statuses</option>
          {FEE_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={dueFilter} onChange={(e) => { setDueFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Due Dates</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
        </select>
      </div>

      <Table
        columns={columns}
        data={pagination.paginated}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="No fee records"
        emptyDescription="Adjust filters or add a fee record."
        pagination={{ page: pagination.page, totalPages: pagination.totalPages, totalItems: pagination.totalItems, onPageChange: pagination.setPage }}
      />

      {/* Department-wise summary */}
      <div className="card p-5">
        <h3 className="mb-4 text-base font-semibold text-secondary-800">Department-wise Summary</h3>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead><tr className="border-b border-secondary-200 text-xs uppercase text-secondary-400">
              <th className="py-2.5 font-medium">Department</th>
              <th className="py-2.5 text-right font-medium">Collected</th>
              <th className="py-2.5 text-right font-medium">Pending</th>
            </tr></thead>
            <tbody className="divide-y divide-secondary-100">
              {deptSummary.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-secondary-400">No data</td></tr>}
              {deptSummary.map((d) => (
                <tr key={d.department} className="hover:bg-secondary-50/60">
                  <td className="py-3 font-medium text-secondary-700">{d.department}</td>
                  <td className="py-3 text-right font-medium text-success-600">{formatINR(d.collected)}</td>
                  <td className="py-3 text-right font-medium text-warning-600">{formatINR(d.pending)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Fee Record' : 'Add Fee Record'} size="md">
        <FeeForm initial={editing} students={students} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={createMutation.isPending || updateMutation.isPending} />
      </Modal>

      {/* Edit due date modal */}
      <DueDateModal target={dueEditTarget} onClose={() => setDueEditTarget(null)} onSave={(date) => dueMutation.mutate({ id: dueEditTarget.id, payload: { ...dueEditTarget, dueDate: date } })} loading={dueMutation.isPending} />

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Fee Record" size="sm"
        footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</Button></>}>
        <p className="text-sm text-secondary-600">Delete fee record for <span className="font-semibold">{deleteTarget?.studentName}</span>?</p>
      </Modal>
    </div>
  );
}

function CalendarIcon() {
  return <span className="text-primary-600">📅</span>;
}

function DueDateModal({ target, onClose, onSave, loading }) {
  const [date, setDate] = useState('');
  const [remove, setRemove] = useState(false);

  // Reset when target changes
  useMemo(() => {
    setDate(target?.dueDate || '');
    setRemove(false);
  }, [target]);

  if (!target) return null;

  return (
    <Modal open={!!target} onClose={onClose} title="Edit Due Date" size="sm"
      footer={<>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={() => { onSave(''); }} disabled={loading}>Remove</Button>
        <Button onClick={() => onSave(date)} loading={loading}>Save</Button>
      </>}>
      <div className="space-y-3">
        <p className="text-sm text-secondary-600">Update the due date for <span className="font-semibold">{target.studentName}</span>.</p>
        <div>
          <label className="label-base">Due Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-base" />
        </div>
      </div>
    </Modal>
  );
}
