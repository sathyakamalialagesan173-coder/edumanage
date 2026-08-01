import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import InputField from '@/components/common/InputField';
import Button from '@/components/common/Button';
import { studentSchema } from '@/utils/validation';
import { ACADEMIC_YEARS, FEE_STATUS_OPTIONS } from '@/utils/constants';

const empty = {
  name: '', rollNumber: '', email: '', phone: '', address: '',
  parentName: '', parentContact: '', department: '', year: '1st Year',
  attendancePercentage: 0, feeStatus: 'Pending', totalFee: 0, paidAmount: 0, dueDate: '',
};

/**
 * Student add/edit form. `departments` is an array of department names.
 * `onSubmit` receives the validated payload. `initial` pre-fills for edit.
 */
export default function StudentForm({ initial, departments = [], onSubmit, onCancel, loading }) {
  const {
    register, handleSubmit, formState: { errors }, reset, watch,
  } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (initial) reset(initial);
    else reset(empty);
  }, [initial, reset]);

  const deptOptions = departments.map((d) => (typeof d === 'string' ? d : d.name));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Full Name" name="name" error={errors.name?.message}
          placeholder="e.g. Aarav Sharma" {...register('name')} />
        <InputField label="Roll Number" name="rollNumber" error={errors.rollNumber?.message}
          placeholder="e.g. CSE2024015" {...register('rollNumber')} />
        <InputField label="Email" name="email" type="email" error={errors.email?.message}
          placeholder="student@edu.in" {...register('email')} />
        <InputField label="Phone" name="phone" type="tel" error={errors.phone?.message}
          placeholder="10-digit mobile" {...register('phone')} />
        <InputField label="Parent Name" name="parentName" error={errors.parentName?.message}
          placeholder="Parent / Guardian" {...register('parentName')} />
        <InputField label="Parent Contact" name="parentContact" type="tel"
          error={errors.parentContact?.message} placeholder="10-digit mobile" {...register('parentContact')} />
        <InputField as="select" label="Department" name="department"
          options={deptOptions} error={errors.department?.message} {...register('department')} />
        <InputField as="select" label="Year" name="year" options={ACADEMIC_YEARS}
          error={errors.year?.message} {...register('year')} />
      </div>

      <InputField as="textarea" label="Address" name="address" error={errors.address?.message}
        placeholder="Full postal address" {...register('address')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <InputField label="Attendance %" name="attendancePercentage" type="number" min="0" max="100"
          error={errors.attendancePercentage?.message} {...register('attendancePercentage')} />
        <InputField as="select" label="Fee Status" name="feeStatus" options={FEE_STATUS_OPTIONS}
          error={errors.feeStatus?.message} {...register('feeStatus')} />
        <InputField label="Due Date" name="dueDate" type="date"
          error={errors.dueDate?.message} {...register('dueDate')} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Total Fee (₹)" name="totalFee" type="number" min="0"
          error={errors.totalFee?.message} {...register('totalFee')} />
        <InputField label="Paid Amount (₹)" name="paidAmount" type="number" min="0"
          error={errors.paidAmount?.message} {...register('paidAmount')} />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? 'Save Changes' : 'Add Student'}
        </Button>
      </div>
    </form>
  );
}
