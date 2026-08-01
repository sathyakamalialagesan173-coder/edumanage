import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Pencil, Mail, Phone, MapPin, User, Calendar, Wallet, GraduationCap, X,
} from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import studentService from '@/services/studentService';
import attendanceService from '@/services/attendanceService';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import InputField from '@/components/common/InputField';
import StatusBadge from '@/components/common/StatusBadge';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { studentSchema } from '@/utils/validation';
import { formatINR, formatDate, formatPercent, todayISO } from '@/utils/formatDate';
import { ACADEMIC_YEARS, FEE_STATUS_OPTIONS } from '@/utils/constants';

function Section({ title, onEdit, children }) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-secondary-800">{title}</h3>
        {onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
        )}
      </div>
      {children}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-100 text-secondary-500">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-secondary-400">{label}</p>
        <p className="truncate text-sm font-medium text-secondary-800">{value || '—'}</p>
      </div>
    </div>
  );
}

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editSection, setEditSection] = useState(null);

  const { data: student, isLoading, error, refetch } = useFetch(['student', id], () => studentService.getById(id));
  const { data: attendance = [] } = useFetch(['attendance'], attendanceService.getAll);

  const studentAttendance = useMemo(
    () => attendance.filter((a) => a.studentId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [attendance, id]
  );

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => studentService.update(id, payload),
    onSuccess: () => { qc.invalidateQueries(['student', id]); qc.invalidateQueries(['students']); toast.success('Updated successfully'); setEditSection(null); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <Loader fullPage label="Loading student…" />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!student) return <ErrorState title="Student not found" />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate('/students')} aria-label="Back"><ArrowLeft className="h-5 w-5" /></Button>
          <div>
            <h1 className="text-2xl font-bold text-secondary-800">{student.name}</h1>
            <p className="text-sm text-secondary-500">{student.rollNumber} · {student.department}</p>
          </div>
        </div>
        <Button onClick={() => setEditSection('personal')}><Pencil className="h-4 w-4" /> Edit Profile</Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Section title="Personal Information" onEdit={() => setEditSection('personal')}>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            <InfoRow icon={Mail} label="Email" value={student.email} />
            <InfoRow icon={Phone} label="Phone" value={student.phone} />
            <InfoRow icon={MapPin} label="Address" value={student.address} />
            <InfoRow icon={User} label="Parent Name" value={student.parentName} />
            <InfoRow icon={Phone} label="Parent Contact" value={student.parentContact} />
          </div>
        </Section>

        <Section title="Academic Information" onEdit={() => setEditSection('academic')}>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            <InfoRow icon={GraduationCap} label="Roll Number" value={student.rollNumber} />
            <InfoRow icon={Building2Icon} label="Department" value={student.department} />
            <InfoRow icon={Calendar} label="Year" value={student.year} />
            <InfoRow icon={Calendar} label="Attendance" value={formatPercent(student.attendancePercentage)} />
          </div>
        </Section>

        <Section title="Fee Information" onEdit={() => setEditSection('fee')}>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            <InfoRow icon={Wallet} label="Total Fee" value={formatINR(student.totalFee)} />
            <InfoRow icon={Wallet} label="Paid Amount" value={formatINR(student.paidAmount)} />
            <InfoRow icon={Wallet} label="Pending Amount" value={formatINR(student.pendingAmount)} />
            <InfoRow icon={Calendar} label="Due Date" value={formatDate(student.dueDate)} />
            <div className="py-2"><span className="text-xs font-medium text-secondary-400">Status</span><div className="mt-1"><StatusBadge status={student.feeStatus} /></div></div>
          </div>
        </Section>

        {/* Attendance history */}
        <Section title="Attendance History">
          <div className="max-h-64 overflow-y-auto scrollbar-thin">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-secondary-200 text-xs uppercase text-secondary-400">
                  <th className="py-2 font-medium">Date</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {studentAttendance.length === 0 && (
                  <tr><td colSpan={2} className="py-6 text-center text-secondary-400">No attendance records</td></tr>
                )}
                {studentAttendance.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 text-secondary-700">{formatDate(a.date)}</td>
                    <td className="py-2.5"><StatusBadge status={a.status} type="attendance" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      {/* Edit modal */}
      <EditModal
        section={editSection}
        student={student}
        onClose={() => setEditSection(null)}
        onSubmit={(values) => updateMutation.mutate({ id, payload: values })}
        loading={updateMutation.isPending}
      />
    </div>
  );
}

function Building2Icon() {
  return <span className="text-xs font-bold">DEPT</span>;
}

function EditModal({ section, student, onClose, onSubmit, loading }) {
  if (!section) return null;
  const titles = { personal: 'Edit Personal Information', academic: 'Edit Academic Information', fee: 'Edit Fee Information' };
  return (
    <Modal open={!!section} onClose={onClose} title={titles[section]} size="lg">
      <EditForm section={section} student={student} onSubmit={onSubmit} onCancel={onClose} loading={loading} />
    </Modal>
  );
}

function EditForm({ section, student, onSubmit, onCancel, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: student,
  });

  const fields = {
    personal: (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Name" name="name" error={errors.name?.message} {...register('name')} />
        <InputField label="Email" name="email" type="email" error={errors.email?.message} {...register('email')} />
        <InputField label="Phone" name="phone" type="tel" error={errors.phone?.message} {...register('phone')} />
        <InputField label="Parent Name" name="parentName" error={errors.parentName?.message} {...register('parentName')} />
        <InputField label="Parent Contact" name="parentContact" type="tel" error={errors.parentContact?.message} {...register('parentContact')} />
        <InputField as="textarea" label="Address" name="address" className="sm:col-span-2" error={errors.address?.message} {...register('address')} />
      </div>
    ),
    academic: (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Roll Number" name="rollNumber" error={errors.rollNumber?.message} {...register('rollNumber')} />
        <InputField as="select" label="Department" name="department" options={['ECE','EEE','Mechanical','Civil','Biomedical','CSE','IT','AIDS','CSBS']} error={errors.department?.message} {...register('department')} />
        <InputField as="select" label="Year" name="year" options={ACADEMIC_YEARS} error={errors.year?.message} {...register('year')} />
        <InputField label="Attendance %" name="attendancePercentage" type="number" min="0" max="100" error={errors.attendancePercentage?.message} {...register('attendancePercentage')} />
      </div>
    ),
    fee: (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Total Fee (₹)" name="totalFee" type="number" min="0" error={errors.totalFee?.message} {...register('totalFee')} />
        <InputField label="Paid Amount (₹)" name="paidAmount" type="number" min="0" error={errors.paidAmount?.message} {...register('paidAmount')} />
        <InputField as="select" label="Fee Status" name="feeStatus" options={FEE_STATUS_OPTIONS} error={errors.feeStatus?.message} {...register('feeStatus')} />
        <InputField label="Due Date" name="dueDate" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
      </div>
    ),
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {fields[section]}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button type="submit" loading={loading}>Save Changes</Button>
      </div>
    </form>
  );
}
