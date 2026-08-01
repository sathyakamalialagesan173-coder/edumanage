import { FEE_STATUS, ATTENDANCE_STATUS } from '@/utils/constants';

const FEE_STYLES = {
  [FEE_STATUS.PAID]: 'bg-success-100 text-success-700',
  [FEE_STATUS.PARTIALLY_PAID]: 'bg-warning-100 text-warning-700',
  [FEE_STATUS.PENDING]: 'bg-secondary-100 text-secondary-600',
  [FEE_STATUS.OVERDUE]: 'bg-danger-100 text-danger-700',
};

const ATT_STYLES = {
  [ATTENDANCE_STATUS.PRESENT]: 'bg-success-100 text-success-700',
  [ATTENDANCE_STATUS.ABSENT]: 'bg-danger-100 text-danger-700',
};

export default function StatusBadge({ status, type = 'fee' }) {
  const styles = type === 'attendance' ? ATT_STYLES : FEE_STYLES;
  const cls = styles[status] || 'bg-secondary-100 text-secondary-600';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
