import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Check, X as XIcon, CalendarCheck, CalendarX, Percent } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { usePagination } from '@/hooks/usePagination';
import attendanceService from '@/services/attendanceService';
import studentService from '@/services/studentService';
import Table from '@/components/table/Table';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import StatusBadge from '@/components/common/StatusBadge';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { attendanceSchema } from '@/utils/validation';
import InputField from '@/components/common/InputField';
import { ATTENDANCE_STATUS, ATTENDANCE_STATUS_OPTIONS } from '@/utils/constants';
import { formatDate, formatPercent, todayISO } from '@/utils/formatDate';

function SummaryCard({ icon: Icon, label, value, tone }) {
  const tones = { success: 'bg-success-50 text-success-600', danger: 'bg-danger-50 text-danger-600', primary: 'bg-primary-50 text-primary-600' };
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
      <div><p className="text-xl font-bold text-secondary-800">{value}</p><p className="text-xs text-secondary-500">{label}</p></div>
    </div>
  );
}

export default function Attendance() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: attendance = [], isLoading, error, refetch } = useFetch(['attendance'], attendanceService.getAll);
  const { data: students = [] } = useFetch(['students'], studentService.getAll);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendance
      .filter((a) => {
        const ms = !q || a.studentName.toLowerCase().includes(q) || a.rollNumber.toLowerCase().includes(q);
        const md = !deptFilter || a.department === deptFilter;
        const my = !yearFilter || a.year === yearFilter;
        const mdate = !dateFilter || a.date === dateFilter;
        return ms && md && my && mdate;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, search, deptFilter, dateFilter, yearFilter]);

  const pagination = usePagination(filtered, { pageSize: 10 });

  const summary = useMemo(() => {
    const present = filtered.filter((a) => a.status === ATTENDANCE_STATUS.PRESENT).length;
    const absent = filtered.filter((a) => a.status === ATTENDANCE_STATUS.ABSENT).length;
    const pct = filtered.length ? (present / filtered.length) * 100 : 0;
    return { present, absent, pct };
  }, [filtered]);

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => attendanceService.update(id, payload),
    onSuccess: () => { qc.invalidateQueries(['attendance']); toast.success('Attendance updated'); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = useMutation({
    mutationFn: attendanceService.remove,
    onSuccess: () => { qc.invalidateQueries(['attendance']); toast.success('Attendance deleted'); setDeleteTarget(null); },
    onError: (e) => toast.error(e.message),
  });
  const createMutation = useMutation({
    mutationFn: attendanceService.create,
    onSuccess: () => { qc.invalidateQueries(['attendance']); toast.success('Attendance marked'); setModalOpen(false); },
    onError: (e) => toast.error(e.message),
  });

  const toggleStatus = (row) => {
    const next = row.status === ATTENDANCE_STATUS.PRESENT ? ATTENDANCE_STATUS.ABSENT : ATTENDANCE_STATUS.PRESENT;
    updateMutation.mutate({ id: row.id, payload: { ...row, status: next } });
  };

  const columns = [
    { key: 'studentName', header: 'Student', render: (r) => <div><p className="font-medium text-secondary-800">{r.studentName}</p><p className="text-xs text-secondary-500">{r.rollNumber}</p></div> },
    { key: 'department', header: 'Dept', render: (r) => <span className="rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-medium text-secondary-600">{r.department}</span> },
    { key: 'year', header: 'Year' },
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} type="attendance" /> },
    { key: 'actions', header: '', align: 'right', render: (r) => (
      <div className="flex items-center justify-end gap-1">
        <button onClick={() => toggleStatus(r)} className={`rounded-md p-1.5 transition ${r.status === 'Present' ? 'text-success-600 hover:bg-success-50' : 'text-danger-600 hover:bg-danger-50'}`} aria-label="Toggle">
          {r.status === 'Present' ? <Check className="h-4 w-4" /> : <XIcon className="h-4 w-4" />}
        </button>
        <button onClick={() => setDeleteTarget(r)} className="rounded-md p-1.5 text-secondary-500 transition hover:bg-danger-50 hover:text-danger-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-secondary-800">Attendance</h1><p className="text-sm text-secondary-500">Mark, update and review attendance records.</p></div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Mark Attendance</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard icon={CalendarCheck} label="Present (filtered)" value={summary.present} tone="success" />
        <SummaryCard icon={CalendarX} label="Absent (filtered)" value={summary.absent} tone="danger" />
        <SummaryCard icon={Percent} label="Attendance %" value={formatPercent(summary.pct)} tone="primary" />
      </div>

      <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); pagination.setPage(1); }} placeholder="Search student…" className="input-base pl-10" />
        </div>
        <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Departments</option>
          {['ECE','EEE','Mechanical','Civil','Biomedical','CSE','IT','AIDS','CSBS'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); pagination.setPage(1); }} className="input-base">
          <option value="">All Years</option>
          {['1st Year','2nd Year','3rd Year','4th Year'].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); pagination.setPage(1); }} className="input-base" />
      </div>

      <Table
        columns={columns}
        data={pagination.paginated}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        emptyTitle="No attendance records"
        emptyDescription="Adjust filters or mark attendance to get started."
        pagination={{ page: pagination.page, totalPages: pagination.totalPages, totalItems: pagination.totalItems, onPageChange: pagination.setPage }}
      />

      <MarkAttendanceModal open={modalOpen} onClose={() => setModalOpen(false)} students={students} onSubmit={(v) => createMutation.mutate(v)} loading={createMutation.isPending} />

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Attendance" size="sm"
        footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</Button></>}>
        <p className="text-sm text-secondary-600">Delete this attendance record for <span className="font-semibold">{deleteTarget?.studentName}</span> on {deleteTarget && formatDate(deleteTarget.date)}?</p>
      </Modal>
    </div>
  );
}

function MarkAttendanceModal({ open, onClose, students, onSubmit, loading }) {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { studentId: '', date: todayISO(), status: ATTENDANCE_STATUS.PRESENT },
  });

  const studentId = watch('studentId');
  const student = students.find((s) => s.id === studentId);

  const handle = (values) => {
    const payload = {
      ...values,
      studentName: student?.name || '',
      rollNumber: student?.rollNumber || '',
      department: student?.department || '',
      year: student?.year || '',
    };
    onSubmit(payload);
    reset();
  };

  return (
    <Modal open={open} onClose={onClose} title="Mark Attendance" size="md">
      <form onSubmit={handleSubmit(handle)} className="space-y-4">
        <InputField as="select" label="Student" name="studentId"
          options={students.map((s) => ({ value: s.id, label: `${s.name} — ${s.rollNumber}` }))}
          error={errors.studentId?.message} {...register('studentId')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField label="Date" name="date" type="date" error={errors.date?.message} {...register('date')} />
          <InputField as="select" label="Status" name="status" options={ATTENDANCE_STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" loading={loading}>Mark</Button>
        </div>
      </form>
    </Modal>
  );
}
