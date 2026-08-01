import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your filters or add a new record to get started.',
  icon: Icon = Inbox,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-100 text-secondary-400">
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-secondary-700">{title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-secondary-500">{description}</p>
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
