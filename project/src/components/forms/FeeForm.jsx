import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputField from '@/components/common/InputField';
import Button from '@/components/common/Button';
import { feeSchema } from '@/utils/validation';
import { ACADEMIC_SESSIONS, FEE_STATUS_OPTIONS } from '@/utils/constants';

const empty = {
  studentId: '', academicYear: ACADEMIC_SESSIONS[0], totalFee: 0,
  paidAmount: 0, dueDate: '', status: 'Pending',
};

export default function FeeForm({ initial, students = [], onSubmit, onCancel, loading }) {
  const {
    register, handleSubmit, formState: { errors }, reset, watch,
  } = useForm({
    resolver: zodResolver(feeSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (initial) reset(initial);
    else reset(empty);
  }, [initial, reset]);

  const studentOptions = students.map((s) => ({
    value: s.id,
    label: `${s.name} — ${s.rollNumber}`,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <InputField as="select" label="Student" name="studentId" options={studentOptions}
        error={errors.studentId?.message} {...register('studentId')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField as="select" label="Academic Year" name="academicYear"
          options={ACADEMIC_SESSIONS} error={errors.academicYear?.message}
          {...register('academicYear')} />
        <InputField as="select" label="Status" name="status" options={FEE_STATUS_OPTIONS}
          error={errors.status?.message} {...register('status')} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Total Fee (₹)" name="totalFee" type="number" min="0"
          error={errors.totalFee?.message} {...register('totalFee')} />
        <InputField label="Paid Amount (₹)" name="paidAmount" type="number" min="0"
          error={errors.paidAmount?.message} {...register('paidAmount')} />
      </div>

      <InputField label="Due Date" name="dueDate" type="date"
        error={errors.dueDate?.message} {...register('dueDate')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? 'Save Changes' : 'Add Fee Record'}
        </Button>
      </div>
    </form>
  );
}
