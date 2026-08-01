import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import InputField from '@/components/common/InputField';
import Button from '@/components/common/Button';
import { teacherSchema } from '@/utils/validation';

const empty = {
  name: '', email: '', subject: '', experience: 0, contact: '', department: '',
};

export default function TeacherForm({ initial, departments = [], onSubmit, onCancel, loading }) {
  const {
    register, handleSubmit, formState: { errors }, reset,
  } = useForm({
    resolver: zodResolver(teacherSchema),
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
          placeholder="e.g. Dr. Suresh Krishnan" {...register('name')} />
        <InputField label="Email" name="email" type="email" error={errors.email?.message}
          placeholder="teacher@college.edu.in" {...register('email')} />
        <InputField label="Subject" name="subject" error={errors.subject?.message}
          placeholder="e.g. Data Structures" {...register('subject')} />
        <InputField label="Experience (years)" name="experience" type="number" min="0" max="50"
          error={errors.experience?.message} {...register('experience')} />
        <InputField label="Contact Number" name="contact" type="tel"
          error={errors.contact?.message} placeholder="10-digit mobile" {...register('contact')} />
        <InputField as="select" label="Department" name="department" options={deptOptions}
          error={errors.department?.message} {...register('department')} />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? 'Save Changes' : 'Add Teacher'}
        </Button>
      </div>
    </form>
  );
}
