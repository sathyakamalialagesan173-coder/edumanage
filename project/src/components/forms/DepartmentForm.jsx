import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputField from '@/components/common/InputField';
import Button from '@/components/common/Button';
import { departmentSchema } from '@/utils/validation';

const empty = { name: '', code: '', hodName: '', description: '' };

export default function DepartmentForm({ initial, onSubmit, onCancel, loading }) {
  const {
    register, handleSubmit, formState: { errors }, reset,
  } = useForm({
    resolver: zodResolver(departmentSchema),
    defaultValues: empty,
  });

  useEffect(() => {
    if (initial) reset(initial);
    else reset(empty);
  }, [initial, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField label="Department Name" name="name" error={errors.name?.message}
          placeholder="e.g. Computer Science & Engineering" {...register('name')} />
        <InputField label="Department Code" name="code" error={errors.code?.message}
          placeholder="e.g. CSE" {...register('code')} />
      </div>
      <InputField label="HOD Name" name="hodName" error={errors.hodName?.message}
        placeholder="e.g. Dr. Suresh Krishnan" {...register('hodName')} />
      <InputField as="textarea" label="Description" name="description" rows={3}
        error={errors.description?.message} placeholder="Short description of the department"
        {...register('description')} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? 'Save Changes' : 'Add Department'}
        </Button>
      </div>
    </form>
  );
}
